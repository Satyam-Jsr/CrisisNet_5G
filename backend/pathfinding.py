"""
Pathfinding and Routing Module
Uses OSRM (Open Source Routing Machine) for real road network routing
"""
import aiohttp
import asyncio
from typing import Dict, List, Optional, Tuple
from models import Resource, Incident

# OSRM Public API endpoint (free, no API key required)
OSRM_BASE_URL = "https://router.project-osrm.org"

# Average speeds by vehicle type (km/h)
VEHICLE_SPEEDS = {
    "ambulance": 60,      # Can use sirens, faster
    "fire_truck": 55,     # Large vehicle, slightly slower
    "police": 65          # Fast response
}


async def get_route(start_lat: float, start_lon: float, 
                   end_lat: float, end_lon: float,
                   vehicle_type: str = "ambulance") -> Optional[Dict]:
    """
    Get optimal route between two points using OSRM
    
    Args:
        start_lat: Starting latitude
        start_lon: Starting longitude
        end_lat: Ending latitude
        end_lon: Ending longitude
        vehicle_type: Type of vehicle (for speed adjustments)
    
    Returns:
        Dictionary with route details or None if routing fails
    """
    try:
        # OSRM format: longitude,latitude (note the order!)
        url = f"{OSRM_BASE_URL}/route/v1/driving/{start_lon},{start_lat};{end_lon},{end_lat}"
        params = {
            "overview": "full",           # Get full route geometry
            "geometries": "geojson",      # GeoJSON format for easy mapping
            "steps": "true",              # Turn-by-turn instructions
            "annotations": "true"         # Additional route data
        }
        
        async with aiohttp.ClientSession() as session:
            async with session.get(url, params=params, timeout=10) as response:
                if response.status != 200:
                    print(f"OSRM routing failed: {response.status}")
                    return None
                
                data = await response.json()
                
                if data.get("code") != "Ok":
                    print(f"OSRM error: {data.get('message')}")
                    return None
                
                # Extract route information
                route = data["routes"][0]
                leg = route["legs"][0]
                
                # Distance in kilometers, duration in seconds
                distance_km = route["distance"] / 1000
                duration_seconds = route["duration"]
                
                # Adjust duration based on vehicle type (emergency vehicles faster)
                base_speed = 40  # Average urban speed
                vehicle_speed = VEHICLE_SPEEDS.get(vehicle_type, base_speed)
                speed_factor = vehicle_speed / base_speed
                adjusted_duration = duration_seconds / speed_factor
                
                # Extract waypoints (coordinates along the route)
                coordinates = route["geometry"]["coordinates"]
                
                # Convert to lat/lon (OSRM returns lon/lat)
                waypoints = [[coord[1], coord[0]] for coord in coordinates]
                
                # Extract turn-by-turn steps
                steps = []
                for step in leg.get("steps", []):
                    steps.append({
                        "instruction": step.get("maneuver", {}).get("instruction", ""),
                        "distance": step.get("distance", 0) / 1000,  # Convert to km
                        "duration": step.get("duration", 0)  # Seconds
                    })
                
                return {
                    "distance_km": round(distance_km, 2),
                    "duration_seconds": int(adjusted_duration),
                    "duration_minutes": round(adjusted_duration / 60, 1),
                    "waypoints": waypoints,
                    "steps": steps,
                    "vehicle_type": vehicle_type,
                    "vehicle_speed": vehicle_speed,
                    "original_duration": int(duration_seconds),
                    "speed_adjustment": round(speed_factor, 2)
                }
                
    except asyncio.TimeoutError:
        print("OSRM routing timeout")
        return None
    except Exception as e:
        print(f"Routing error: {e}")
        return None


async def get_route_for_assignment(resource: Resource, incident: Incident) -> Optional[Dict]:
    """
    Get route for a resource assigned to an incident
    
    Args:
        resource: The assigned resource
        incident: The target incident
    
    Returns:
        Route details with ETA and path
    """
    return await get_route(
        resource.latitude,
        resource.longitude,
        incident.latitude,
        incident.longitude,
        resource.type
    )


async def calculate_eta(resource: Resource, incident: Incident) -> Dict:
    """
    Calculate estimated time of arrival with fallback to straight-line distance
    
    Args:
        resource: The resource
        incident: The incident
    
    Returns:
        Dictionary with ETA and distance
    """
    # Try to get real route
    route = await get_route_for_assignment(resource, incident)
    
    if route:
        return {
            "eta_minutes": route["duration_minutes"],
            "distance_km": route["distance_km"],
            "route_available": True,
            "method": "road_network"
        }
    
    # Fallback to straight-line distance estimate
    from advanced_allocation import haversine_distance
    
    distance = haversine_distance(
        resource.latitude, resource.longitude,
        incident.latitude, incident.longitude
    )
    
    # Estimate time: assume 40 km/h average urban speed
    speed = VEHICLE_SPEEDS.get(resource.type, 40)
    eta_minutes = (distance / speed) * 60
    
    return {
        "eta_minutes": round(eta_minutes, 1),
        "distance_km": round(distance, 2),
        "route_available": False,
        "method": "straight_line_estimate"
    }


async def get_multiple_routes(assignments: List[Tuple[Resource, Incident]]) -> Dict[str, Dict]:
    """
    Get routes for multiple resource-incident assignments in parallel
    
    Args:
        assignments: List of (resource, incident) tuples
    
    Returns:
        Dictionary mapping assignment keys to route data
    """
    tasks = []
    keys = []
    
    for resource, incident in assignments:
        key = f"{resource.id}->{incident.id}"
        keys.append(key)
        tasks.append(get_route_for_assignment(resource, incident))
    
    # Execute all routing requests in parallel
    results = await asyncio.gather(*tasks, return_exceptions=True)
    
    # Map results to keys
    routes = {}
    for key, result in zip(keys, results):
        if isinstance(result, Exception):
            routes[key] = None
        else:
            routes[key] = result
    
    return routes


def format_eta_display(eta_minutes: float) -> str:
    """
    Format ETA for display
    
    Args:
        eta_minutes: ETA in minutes
    
    Returns:
        Formatted string (e.g., "5 min", "1.5 hrs")
    """
    if eta_minutes < 60:
        return f"{int(eta_minutes)} min"
    else:
        hours = eta_minutes / 60
        return f"{hours:.1f} hrs"


def get_route_color(eta_minutes: float) -> str:
    """
    Get color for route based on ETA
    
    Args:
        eta_minutes: ETA in minutes
    
    Returns:
        Hex color code
    """
    if eta_minutes < 5:
        return "#10b981"  # Green (fast)
    elif eta_minutes < 15:
        return "#f59e0b"  # Orange (moderate)
    else:
        return "#ef4444"  # Red (slow)


# Route caching to reduce API calls
route_cache = {}
CACHE_TTL = 300  # 5 minutes


async def get_cached_route(start_lat: float, start_lon: float,
                          end_lat: float, end_lon: float,
                          vehicle_type: str) -> Optional[Dict]:
    """
    Get route with caching to reduce API calls
    
    Args:
        Same as get_route
    
    Returns:
        Cached or fresh route data
    """
    import time
    
    # Create cache key (rounded to 4 decimal places for matching)
    key = f"{round(start_lat, 4)},{round(start_lon, 4)}-{round(end_lat, 4)},{round(end_lon, 4)}-{vehicle_type}"
    
    # Check cache
    if key in route_cache:
        cached_data, timestamp = route_cache[key]
        if time.time() - timestamp < CACHE_TTL:
            return cached_data
    
    # Get fresh route
    route = await get_route(start_lat, start_lon, end_lat, end_lon, vehicle_type)
    
    # Cache the result
    if route:
        route_cache[key] = (route, time.time())
    
    return route
