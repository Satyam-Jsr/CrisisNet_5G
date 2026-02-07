"""
Intelligent Resource Allocation Engine
Implements nearest-resource assignment using Haversine distance formula
"""

from math import radians, sin, cos, sqrt, atan2
from typing import Optional, Dict
from models import Resource, Incident


def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """
    Calculate the great circle distance between two points on Earth
    Returns distance in kilometers
    
    Args:
        lat1, lon1: First point coordinates
        lat2, lon2: Second point coordinates
    
    Returns:
        Distance in kilometers
    """
    # Radius of Earth in kilometers
    R = 6371.0
    
    # Convert degrees to radians
    lat1_rad = radians(lat1)
    lon1_rad = radians(lon1)
    lat2_rad = radians(lat2)
    lon2_rad = radians(lon2)
    
    # Differences
    dlat = lat2_rad - lat1_rad
    dlon = lon2_rad - lon1_rad
    
    # Haversine formula
    a = sin(dlat / 2)**2 + cos(lat1_rad) * cos(lat2_rad) * sin(dlon / 2)**2
    c = 2 * atan2(sqrt(a), sqrt(1 - a))
    
    distance = R * c
    return distance


def allocate_resource(incident: Incident, resources: list[Resource]) -> Optional[Dict]:
    """
    Assign nearest available resource to an incident
    
    Args:
        incident: The incident requiring response
        resources: List of all resources
    
    Returns:
        Dictionary with assignment details or None if no resources available
    """
    # Filter available resources
    available_resources = [r for r in resources if r.available]
    
    if not available_resources:
        return None
    
    # Find nearest resource
    nearest_resource = None
    min_distance = float('inf')
    
    for resource in available_resources:
        distance = haversine_distance(
            incident.latitude,
            incident.longitude,
            resource.latitude,
            resource.longitude
        )
        
        if distance < min_distance:
            min_distance = distance
            nearest_resource = resource
    
    if nearest_resource:
        # Mark resource as unavailable
        nearest_resource.available = False
        
        # TODO: Future enhancements
        # - Priority-based allocation (severity consideration)
        # - Route optimization with road network
        # - Multi-resource coordination
        # - Capacity constraints
        
        return {
            "incident_id": incident.id,
            "assigned_resource_id": nearest_resource.id,
            "resource_type": nearest_resource.type,
            "distance_km": round(min_distance, 2),
            "eta_minutes": round(min_distance * 2.5)  # Rough estimate: ~24 km/h avg
        }
    
    return None
