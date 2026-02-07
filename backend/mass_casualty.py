"""
Mass Casualty Event Detection & Management
Detects and handles large-scale disaster events with multiple casualties
"""
from typing import List, Dict, Optional, Tuple
from datetime import datetime, timedelta
from models import Incident, Resource
from advanced_allocation import haversine_distance

# Mass casualty thresholds
MASS_CASUALTY_RADIUS_KM = 0.5  # Incidents within 500m
MASS_CASUALTY_MIN_INCIDENTS = 3  # At least 3 incidents
MASS_CASUALTY_TIME_WINDOW = 900  # Within 15 minutes
CRITICAL_INCIDENT_MIN = 2  # 2+ critical incidents = mass casualty

# Active mass casualty events
active_mass_casualty_events = []


class MassCasualtyEvent:
    """Represents a mass casualty event"""
    def __init__(self, incidents: List[Incident], detected_at: datetime):
        self.id = f"mce_{int(detected_at.timestamp())}"
        self.incidents = incidents
        self.detected_at = detected_at
        
        # Calculate center point (average location)
        self.center_lat = sum(i.latitude for i in incidents) / len(incidents)
        self.center_lon = sum(i.longitude for i in incidents) / len(incidents)
        
        # Calculate severity
        self.total_incidents = len(incidents)
        self.critical_count = sum(1 for i in incidents if i.severity == "critical")
        self.high_count = sum(1 for i in incidents if i.severity == "high")
        
        # Determine event type
        self.event_types = list(set(i.incident_type for i in incidents))
        self.primary_type = self._determine_primary_type()
        
        # Calculate radius
        self.radius_km = self._calculate_radius()
        
        # Status
        self.status = "active"
        self.resolved_at = None
        
        # Resource allocation tracking
        self.allocated_resources = []
        self.required_resources = self._estimate_required_resources()
    
    def _determine_primary_type(self) -> str:
        """Determine the primary type of mass casualty event"""
        type_counts = {}
        for incident in self.incidents:
            type_counts[incident.incident_type] = type_counts.get(incident.incident_type, 0) + 1
        
        # Most common type
        primary = max(type_counts.items(), key=lambda x: x[1])[0]
        
        # Special classifications
        if "fire" in self.event_types and "medical" in self.event_types:
            return "building_collapse"  # Fire + medical suggests building incident
        elif "fire" in self.event_types and len(self.incidents) >= 5:
            return "major_fire"
        elif self.critical_count >= 3:
            return "mass_casualty"
        elif "medical" in self.event_types and self.total_incidents >= 4:
            return "disease_outbreak"
        else:
            return primary
    
    def _calculate_radius(self) -> float:
        """Calculate radius of affected area"""
        if len(self.incidents) < 2:
            return 0.5
        
        max_distance = 0
        for i in range(len(self.incidents)):
            for j in range(i + 1, len(self.incidents)):
                dist = haversine_distance(
                    self.incidents[i].latitude,
                    self.incidents[i].longitude,
                    self.incidents[j].latitude,
                    self.incidents[j].longitude
                )
                max_distance = max(max_distance, dist)
        
        return max_distance / 2 + 0.2  # Radius + buffer
    
    def _estimate_required_resources(self) -> Dict[str, int]:
        """Estimate required resources based on incident severity"""
        required = {
            "ambulance": 0,
            "fire": 0,
            "police": 0
        }
        
        for incident in self.incidents:
            if incident.incident_type == "medical":
                # Medical incidents need ambulances
                if incident.severity == "critical":
                    required["ambulance"] += 2
                else:
                    required["ambulance"] += 1
            elif incident.incident_type == "fire":
                # Fire incidents need fire trucks
                if incident.severity == "critical":
                    required["fire"] += 2
                else:
                    required["fire"] += 1
            elif incident.incident_type == "security":
                # Security incidents need police
                required["police"] += 1
        
        # Mass casualty events always need police for crowd control
        required["police"] = max(required["police"], 2)
        
        return required
    
    def get_severity_level(self) -> str:
        """Get overall severity level of the event"""
        if self.critical_count >= 3:
            return "catastrophic"
        elif self.critical_count >= 2:
            return "severe"
        elif self.total_incidents >= 5:
            return "major"
        else:
            return "moderate"
    
    def get_priority_score(self) -> int:
        """Get priority score (higher = more urgent)"""
        score = 0
        score += self.critical_count * 50
        score += self.high_count * 30
        score += self.total_incidents * 10
        return score
    
    def add_incident(self, incident: Incident):
        """Add a new incident to this mass casualty event"""
        if incident not in self.incidents:
            self.incidents.append(incident)
            self.total_incidents = len(self.incidents)
            self.critical_count = sum(1 for i in self.incidents if i.severity == "critical")
            self.high_count = sum(1 for i in self.incidents if i.severity == "high")
            self.radius_km = self._calculate_radius()
            self.required_resources = self._estimate_required_resources()
    
    def mark_resolved(self):
        """Mark event as resolved"""
        self.status = "resolved"
        self.resolved_at = datetime.now()
    
    def is_near(self, lat: float, lon: float) -> bool:
        """Check if location is near this event"""
        distance = haversine_distance(self.center_lat, self.center_lon, lat, lon)
        return distance <= self.radius_km
    
    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "center": [self.center_lat, self.center_lon],
            "radius_km": round(self.radius_km, 2),
            "total_incidents": self.total_incidents,
            "critical_count": self.critical_count,
            "high_count": self.high_count,
            "primary_type": self.primary_type,
            "event_types": self.event_types,
            "severity_level": self.get_severity_level(),
            "priority_score": self.get_priority_score(),
            "detected_at": self.detected_at.isoformat(),
            "status": self.status,
            "resolved_at": self.resolved_at.isoformat() if self.resolved_at else None,
            "required_resources": self.required_resources,
            "incident_ids": [inc.id for inc in self.incidents]
        }


def detect_mass_casualty_event(incidents: List[Incident]) -> Optional[MassCasualtyEvent]:
    """
    Detect if recent incidents form a mass casualty event
    
    Args:
        incidents: List of all active incidents
    
    Returns:
        MassCasualtyEvent if detected, None otherwise
    """
    if len(incidents) < MASS_CASUALTY_MIN_INCIDENTS:
        return None
    
    # Get recent incidents (within time window)
    now = datetime.now()
    recent_incidents = [
        inc for inc in incidents
        if (now - inc.reported_time).total_seconds() <= MASS_CASUALTY_TIME_WINDOW
    ]
    
    if len(recent_incidents) < MASS_CASUALTY_MIN_INCIDENTS:
        return None
    
    # Find clusters of incidents
    clusters = find_incident_clusters(recent_incidents)
    
    for cluster in clusters:
        if len(cluster) >= MASS_CASUALTY_MIN_INCIDENTS:
            # Check if this is a new mass casualty event
            critical_count = sum(1 for i in cluster if i.severity == "critical")
            
            # Conditions for mass casualty:
            # 1. 3+ incidents in same area AND time window
            # 2. OR 2+ critical incidents in same area
            if len(cluster) >= MASS_CASUALTY_MIN_INCIDENTS or critical_count >= CRITICAL_INCIDENT_MIN:
                return MassCasualtyEvent(cluster, now)
    
    return None


def find_incident_clusters(incidents: List[Incident]) -> List[List[Incident]]:
    """
    Find clusters of incidents within radius
    
    Returns:
        List of incident clusters
    """
    clusters = []
    used = set()
    
    for i, incident in enumerate(incidents):
        if i in used:
            continue
        
        cluster = [incident]
        used.add(i)
        
        # Find all incidents within radius
        for j, other in enumerate(incidents):
            if j in used or i == j:
                continue
            
            distance = haversine_distance(
                incident.latitude,
                incident.longitude,
                other.latitude,
                other.longitude
            )
            
            if distance <= MASS_CASUALTY_RADIUS_KM:
                cluster.append(other)
                used.add(j)
        
        if len(cluster) >= 2:
            clusters.append(cluster)
    
    return clusters


def check_expand_existing_event(new_incident: Incident) -> Optional[MassCasualtyEvent]:
    """
    Check if new incident should be added to existing mass casualty event
    
    Args:
        new_incident: Newly reported incident
    
    Returns:
        MassCasualtyEvent if should be added, None otherwise
    """
    global active_mass_casualty_events
    
    for event in active_mass_casualty_events:
        if event.status != "active":
            continue
        
        # Check if incident is near this event
        if event.is_near(new_incident.latitude, new_incident.longitude):
            # Check time proximity
            time_diff = (datetime.now() - event.detected_at).total_seconds()
            if time_diff <= MASS_CASUALTY_TIME_WINDOW * 2:  # Double window for expansion
                return event
    
    return None


def add_mass_casualty_event(event: MassCasualtyEvent):
    """Add a new mass casualty event to active list"""
    global active_mass_casualty_events
    active_mass_casualty_events.append(event)


def resolve_mass_casualty_event(event_id: str) -> bool:
    """Mark a mass casualty event as resolved"""
    global active_mass_casualty_events
    
    for event in active_mass_casualty_events:
        if event.id == event_id:
            event.mark_resolved()
            return True
    
    return False


def get_active_mass_casualty_events() -> List[Dict]:
    """Get all active mass casualty events"""
    global active_mass_casualty_events
    
    return [
        event.to_dict()
        for event in active_mass_casualty_events
        if event.status == "active"
    ]


def get_mass_casualty_statistics() -> Dict:
    """Get statistics about mass casualty events"""
    global active_mass_casualty_events
    
    active = [e for e in active_mass_casualty_events if e.status == "active"]
    resolved = [e for e in active_mass_casualty_events if e.status == "resolved"]
    
    return {
        "total_events": len(active_mass_casualty_events),
        "active_events": len(active),
        "resolved_events": len(resolved),
        "total_incidents_involved": sum(e.total_incidents for e in active_mass_casualty_events),
        "highest_priority": max([e.get_priority_score() for e in active], default=0),
        "severity_breakdown": {
            "catastrophic": sum(1 for e in active if e.get_severity_level() == "catastrophic"),
            "severe": sum(1 for e in active if e.get_severity_level() == "severe"),
            "major": sum(1 for e in active if e.get_severity_level() == "major"),
            "moderate": sum(1 for e in active if e.get_severity_level() == "moderate")
        }
    }


def get_resource_deficit(event: MassCasualtyEvent, available_resources: List[Resource]) -> Dict:
    """
    Calculate resource deficit for a mass casualty event
    
    Args:
        event: MassCasualtyEvent
        available_resources: List of available resources
    
    Returns:
        Dict showing required vs available for each type
    """
    available_by_type = {
        "ambulance": 0,
        "fire": 0,
        "police": 0
    }
    
    for resource in available_resources:
        if resource.status == "available":
            available_by_type[resource.resource_type] = available_by_type.get(resource.resource_type, 0) + 1
    
    deficit = {}
    for res_type, required in event.required_resources.items():
        available = available_by_type.get(res_type, 0)
        deficit[res_type] = {
            "required": required,
            "available": available,
            "deficit": max(0, required - available)
        }
    
    return deficit


# Predefined mass casualty scenarios for demo
DEMO_MASS_CASUALTY_SCENARIOS = {
    "building_collapse": {
        "name": "Multi-Story Building Collapse",
        "center": [13.0827, 80.2707],
        "incidents": [
            {"type": "medical", "severity": "critical", "offset": [0, 0]},
            {"type": "medical", "severity": "critical", "offset": [0.001, 0.001]},
            {"type": "fire", "severity": "high", "offset": [0.002, -0.001]},
            {"type": "medical", "severity": "high", "offset": [-0.001, 0.002]},
            {"type": "security", "severity": "medium", "offset": [0.003, 0]},
        ]
    },
    "train_derailment": {
        "name": "Train Derailment",
        "center": [13.0500, 80.2500],
        "incidents": [
            {"type": "medical", "severity": "critical", "offset": [0, 0]},
            {"type": "medical", "severity": "critical", "offset": [0.002, 0]},
            {"type": "fire", "severity": "critical", "offset": [0.001, 0.001]},
            {"type": "medical", "severity": "high", "offset": [0.003, 0.002]},
            {"type": "medical", "severity": "high", "offset": [-0.001, 0.001]},
            {"type": "security", "severity": "high", "offset": [0.004, 0]},
        ]
    },
    "explosion": {
        "name": "Industrial Explosion",
        "center": [13.1000, 80.2800],
        "incidents": [
            {"type": "fire", "severity": "critical", "offset": [0, 0]},
            {"type": "medical", "severity": "critical", "offset": [0.001, -0.001]},
            {"type": "medical", "severity": "critical", "offset": [-0.001, 0.001]},
            {"type": "medical", "severity": "high", "offset": [0.002, 0]},
            {"type": "fire", "severity": "high", "offset": [0.002, 0.002]},
        ]
    }
}
