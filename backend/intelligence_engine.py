"""
Intelligence Engine for CrisisNet 5G
Advanced crisis management algorithms
"""
import asyncio
from datetime import datetime, timedelta
from typing import List, Dict, Optional, Tuple
from models import Incident, Resource
from advanced_allocation import haversine_distance
import math

# System state tracking
resource_cooldowns = {}  # resource_id -> timestamp
incident_timestamps = []  # List of incident timestamps for surge detection
escalation_timers = {}  # incident_id -> timestamp
incident_clusters = {}  # cluster_id -> [incident_ids]
allocation_reasons = {}  # incident_id -> reason string

# Configuration
CRITICAL_SEVERITY = 5
HIGH_SEVERITY = 4
ESCALATION_TIMEOUT = 300  # 5 minutes in seconds
COOLDOWN_PERIOD = 120  # 2 minutes in seconds
CLUSTERING_RADIUS = 0.5  # 0.5 km
SURGE_THRESHOLD = 5  # Number of incidents
SURGE_WINDOW = 600  # 10 minutes in seconds


def check_surge_mode(incidents: List[Incident]) -> bool:
    """
    Detect if system is under surge conditions
    Returns True if SURGE_THRESHOLD incidents in SURGE_WINDOW
    """
    global incident_timestamps
    
    current_time = datetime.now()
    cutoff_time = current_time - timedelta(seconds=SURGE_WINDOW)
    
    # Clean old timestamps
    incident_timestamps = [ts for ts in incident_timestamps if ts > cutoff_time]
    
    # Count recent incidents
    recent_count = len([inc for inc in incidents if inc.timestamp > cutoff_time])
    
    return recent_count >= SURGE_THRESHOLD


def register_incident_timestamp():
    """Record new incident timestamp for surge detection"""
    global incident_timestamps
    incident_timestamps.append(datetime.now())


def is_resource_on_cooldown(resource_id: str) -> bool:
    """Check if resource is in cooldown period after deployment"""
    global resource_cooldowns
    
    if resource_id not in resource_cooldowns:
        return False
    
    cooldown_end = resource_cooldowns[resource_id]
    return datetime.now() < cooldown_end


def set_resource_cooldown(resource_id: str):
    """Set cooldown timer for resource"""
    global resource_cooldowns
    resource_cooldowns[resource_id] = datetime.now() + timedelta(seconds=COOLDOWN_PERIOD)


def clear_resource_cooldown(resource_id: str):
    """Clear cooldown when resource becomes available"""
    global resource_cooldowns
    if resource_id in resource_cooldowns:
        del resource_cooldowns[resource_id]


def detect_incident_cluster(new_incident: Incident, existing_incidents: List[Incident]) -> Optional[str]:
    """
    Detect if incident belongs to existing cluster
    Returns cluster_id or None
    """
    global incident_clusters
    
    # Check existing clusters
    for cluster_id, incident_ids in incident_clusters.items():
        # Get first incident in cluster for comparison
        cluster_incidents = [inc for inc in existing_incidents if inc.id in incident_ids]
        if not cluster_incidents:
            continue
        
        reference_incident = cluster_incidents[0]
        distance = haversine_distance(
            new_incident.latitude, new_incident.longitude,
            reference_incident.latitude, reference_incident.longitude
        )
        
        # Check if within clustering radius and same type
        if distance <= CLUSTERING_RADIUS and new_incident.type == reference_incident.type:
            return cluster_id
    
    # No cluster found, create new one
    cluster_id = f"cluster_{len(incident_clusters) + 1}"
    incident_clusters[cluster_id] = [new_incident.id]
    return cluster_id


def add_incident_to_cluster(incident_id: str, cluster_id: str):
    """Add incident to existing cluster"""
    global incident_clusters
    if cluster_id in incident_clusters:
        incident_clusters[cluster_id].append(incident_id)


def get_cluster_severity(cluster_id: str, incidents: List[Incident]) -> int:
    """Calculate aggregate severity for incident cluster"""
    global incident_clusters
    
    if cluster_id not in incident_clusters:
        return 0
    
    cluster_incident_ids = incident_clusters[cluster_id]
    cluster_incidents = [inc for inc in incidents if inc.id in cluster_incident_ids]
    
    if not cluster_incidents:
        return 0
    
    # Average severity with bonus for cluster size
    avg_severity = sum(inc.severity for inc in cluster_incidents) / len(cluster_incidents)
    cluster_bonus = min(len(cluster_incidents) - 1, 2)  # Max +2 for clustering
    
    return min(5, int(avg_severity + cluster_bonus))


def check_escalation_needed(incident: Incident) -> Tuple[bool, int]:
    """
    Check if incident needs severity escalation due to timeout
    Returns (should_escalate, new_severity)
    """
    global escalation_timers
    
    # Only escalate unassigned or pending incidents
    if incident.status == "resolved":
        return False, incident.severity
    
    # Already at max severity
    if incident.severity >= CRITICAL_SEVERITY:
        return False, incident.severity
    
    # Check if escalation timer exists
    if incident.id not in escalation_timers:
        escalation_timers[incident.id] = incident.timestamp
        return False, incident.severity
    
    # Check if timeout exceeded
    start_time = escalation_timers[incident.id]
    elapsed = (datetime.now() - start_time).total_seconds()
    
    if elapsed > ESCALATION_TIMEOUT:
        new_severity = min(incident.severity + 1, CRITICAL_SEVERITY)
        escalation_timers[incident.id] = datetime.now()  # Reset timer
        return True, new_severity
    
    return False, incident.severity


def calculate_allocation_score_with_reason(
    incident: Incident, 
    resource: Resource, 
    network_mode: str = "good",
    is_surge: bool = False
) -> Tuple[float, str]:
    """
    Calculate allocation score with explanation
    Returns (score, reason_string)
    """
    distance = haversine_distance(
        incident.latitude, incident.longitude,
        resource.latitude, resource.longitude
    )
    
    # Base score (lower is better)
    score = distance * 5
    reason_parts = [f"Distance: {distance:.2f}km"]
    
    # Severity weighting (critical incidents prioritized)
    severity_weight = incident.severity * 2
    score += severity_weight
    reason_parts.append(f"Severity {incident.severity}/5 (weight: {severity_weight})")
    
    # Type matching bonus
    type_bonus = 0
    if incident.type == "fire" and resource.type == "fire_truck":
        type_bonus = -10
        reason_parts.append("Perfect match: Fire → Fire Truck (-10)")
    elif incident.type == "medical" and resource.type == "ambulance":
        type_bonus = -10
        reason_parts.append("Perfect match: Medical → Ambulance (-10)")
    elif incident.type == "accident" and resource.type == "police":
        type_bonus = -5
        reason_parts.append("Good match: Accident → Police (-5)")
    else:
        reason_parts.append("Generic resource assignment")
    
    score += type_bonus
    
    # Network reliability factor
    if network_mode == "degraded":
        network_penalty = distance * 0.5
        score += network_penalty
        reason_parts.append(f"Network degraded penalty (+{network_penalty:.1f})")
    elif network_mode == "offline":
        score += 100  # Heavy penalty for offline
        reason_parts.append("OFFLINE: Queued for sync")
    
    # Surge mode factor (prefer closer resources)
    if is_surge:
        score += distance * 2
        reason_parts.append(f"Surge mode: Distance penalty (+{distance * 2:.1f})")
    
    # Cooldown penalty
    if is_resource_on_cooldown(resource.id):
        score += 50
        reason_parts.append("Resource on cooldown (+50)")
    
    reason = " | ".join(reason_parts)
    return score, reason


def dynamic_reallocation(
    critical_incident: Incident,
    incidents: List[Incident],
    resources: List[Resource]
) -> Optional[Tuple[Resource, Incident, str]]:
    """
    Reallocate resource from lower-priority incident to critical one
    Returns (resource, old_incident, reason) or None
    """
    # Only for critical incidents (severity 5)
    if critical_incident.severity < CRITICAL_SEVERITY:
        return None
    
    # Find deployed resources on lower priority incidents
    candidates = []
    
    for resource in resources:
        if resource.available:
            continue
        
        # Find incident this resource is assigned to
        assigned_incident = next(
            (inc for inc in incidents if inc.assigned_resource_id == resource.id),
            None
        )
        
        if not assigned_incident:
            continue
        
        # Only reallocate from lower severity
        if assigned_incident.severity < critical_incident.severity:
            distance = haversine_distance(
                critical_incident.latitude, critical_incident.longitude,
                resource.latitude, resource.longitude
            )
            candidates.append((resource, assigned_incident, distance))
    
    if not candidates:
        return None
    
    # Choose closest resource
    candidates.sort(key=lambda x: x[2])
    best_resource, old_incident, distance = candidates[0]
    
    reason = f"CRITICAL OVERRIDE: Reassigned from incident {old_incident.id} (severity {old_incident.severity}) to {critical_incident.id} (severity {critical_incident.severity})"
    
    return best_resource, old_incident, reason


def optimize_resource_distribution(
    incidents: List[Incident],
    resources: List[Resource]
) -> Dict[str, List[str]]:
    """
    Calculate optimal resource distribution to prevent clustering
    Returns zone_id -> [resource_ids] mapping
    """
    # Define zones (simple grid for Chennai area)
    zones = {
        "north": {"lat_min": 13.1, "lat_max": 13.2, "lon_min": 80.2, "lon_max": 80.3},
        "south": {"lat_min": 13.0, "lat_max": 13.1, "lon_min": 80.2, "lon_max": 80.3},
        "east": {"lat_min": 13.05, "lat_max": 13.15, "lon_min": 80.25, "lon_max": 80.35},
        "west": {"lat_min": 13.05, "lat_max": 13.15, "lon_min": 80.15, "lon_max": 80.25},
    }
    
    distribution = {zone: [] for zone in zones}
    
    for resource in resources:
        for zone_id, bounds in zones.items():
            if (bounds["lat_min"] <= resource.latitude <= bounds["lat_max"] and
                bounds["lon_min"] <= resource.longitude <= bounds["lon_max"]):
                distribution[zone_id].append(resource.id)
                break
    
    return distribution


def get_allocation_reason(incident_id: str) -> str:
    """Retrieve allocation reason for incident"""
    return allocation_reasons.get(incident_id, "Standard allocation")


def set_allocation_reason(incident_id: str, reason: str):
    """Store allocation reason for incident"""
    allocation_reasons[incident_id] = reason


def get_surge_metrics() -> Dict:
    """Get current surge detection metrics"""
    global incident_timestamps
    
    current_time = datetime.now()
    cutoff_time = current_time - timedelta(seconds=SURGE_WINDOW)
    
    recent_incidents = [ts for ts in incident_timestamps if ts > cutoff_time]
    
    return {
        "recent_count": len(recent_incidents),
        "threshold": SURGE_THRESHOLD,
        "window_seconds": SURGE_WINDOW,
        "is_surge": len(recent_incidents) >= SURGE_THRESHOLD,
        "seconds_to_surge": max(0, SURGE_THRESHOLD - len(recent_incidents))
    }


def get_system_intelligence_status() -> Dict:
    """Get comprehensive intelligence system status"""
    return {
        "surge_mode": get_surge_metrics(),
        "active_clusters": len(incident_clusters),
        "resources_on_cooldown": len([r for r, t in resource_cooldowns.items() if datetime.now() < t]),
        "escalation_timers_active": len(escalation_timers),
        "total_allocations": len(allocation_reasons)
    }
