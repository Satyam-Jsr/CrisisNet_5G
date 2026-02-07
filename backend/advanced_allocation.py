"""
Advanced allocation with priority consideration
Extends basic allocation with severity weighting
"""

from typing import Optional, Dict, List
from models import Resource, Incident
from allocation import haversine_distance


def allocate_with_priority(
    incident: Incident,
    resources: List[Resource],
    pending_incidents: List[Incident]
) -> Optional[Dict]:
    """
    Advanced resource allocation considering:
    - Distance (proximity)
    - Severity (priority)
    - Resource type matching
    - Pending incident load
    
    Args:
        incident: New incident requiring response
        resources: Available resource pool
        pending_incidents: Currently unassigned incidents
    
    Returns:
        Assignment details with scoring
    """
    available_resources = [r for r in resources if r.available]
    
    if not available_resources:
        return None
    
    # Calculate weighted scores for each resource
    best_resource = None
    best_score = float('-inf')
    best_distance = 0
    
    for resource in available_resources:
        distance = haversine_distance(
            incident.latitude,
            incident.longitude,
            resource.latitude,
            resource.longitude
        )
        
        # Scoring formula (lower is better, so negate)
        # Priority weight: severity level (1-5)
        # Distance weight: inverse distance
        # Type matching: bonus if resource type matches incident
        
        distance_score = -distance  # Negative because closer is better
        severity_weight = incident.severity * 2  # Amplify severity importance
        
        # Type matching bonus
        type_bonus = 0
        if incident.type == 'fire' and resource.type == 'fire_truck':
            type_bonus = 10
        elif incident.type == 'medical' and resource.type == 'ambulance':
            type_bonus = 10
        elif incident.type == 'accident' and resource.type == 'police':
            type_bonus = 5
        
        # Calculate total score
        total_score = (distance_score * 5) + severity_weight + type_bonus
        
        if total_score > best_score:
            best_score = total_score
            best_resource = resource
            best_distance = distance
    
    if best_resource:
        best_resource.available = False
        
        return {
            "incident_id": incident.id,
            "assigned_resource_id": best_resource.id,
            "resource_type": best_resource.type,
            "distance_km": round(best_distance, 2),
            "eta_minutes": round(best_distance * 2.5),
            "priority_score": round(best_score, 2),
            "allocation_method": "priority_weighted"
        }
    
    return None


def get_resource_utilization(resources: List[Resource]) -> Dict:
    """
    Calculate resource utilization metrics
    
    Returns:
        Dictionary with utilization statistics
    """
    total = len(resources)
    available = len([r for r in resources if r.available])
    deployed = total - available
    utilization_pct = (deployed / total * 100) if total > 0 else 0
    
    by_type = {}
    for resource in resources:
        rtype = resource.type
        if rtype not in by_type:
            by_type[rtype] = {'total': 0, 'available': 0, 'deployed': 0}
        by_type[rtype]['total'] += 1
        if resource.available:
            by_type[rtype]['available'] += 1
        else:
            by_type[rtype]['deployed'] += 1
    
    return {
        'total_resources': total,
        'available': available,
        'deployed': deployed,
        'utilization_percentage': round(utilization_pct, 1),
        'by_type': by_type
    }


# TODO: Future advanced features
# - Dynamic rerouting when new high-priority incidents arrive
# - Resource reallocation based on incident duration
# - Predictive allocation using historical patterns
# - Multi-resource coordination for complex incidents
# - Geographic clustering for efficient coverage
