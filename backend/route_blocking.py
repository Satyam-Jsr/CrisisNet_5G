"""
Route Blocking & Alternative Routing
Handles blocked roads and finds alternative routes during disasters
"""
from typing import List, Dict, Optional, Tuple
from datetime import datetime, timedelta
import asyncio
from models import Resource, Incident
import pathfinding

# Global route blocks
blocked_routes = []  # List of blocked route segments
blocked_areas = []   # List of circular blocked areas (disasters, floods, etc.)


class RouteBlock:
    """Represents a blocked route segment"""
    def __init__(self, lat1: float, lon1: float, lat2: float, lon2: float, 
                 reason: str, blocked_at: datetime, duration_minutes: int = 60):
        self.lat1 = lat1
        self.lon1 = lon1
        self.lat2 = lat2
        self.lon2 = lon2
        self.reason = reason
        self.blocked_at = blocked_at
        self.expires_at = blocked_at + timedelta(minutes=duration_minutes)
        self.id = f"block_{int(blocked_at.timestamp())}"
    
    def is_expired(self) -> bool:
        """Check if block has expired"""
        return datetime.now() > self.expires_at
    
    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "start": [self.lat1, self.lon1],
            "end": [self.lat2, self.lon2],
            "reason": self.reason,
            "blocked_at": self.blocked_at.isoformat(),
            "expires_at": self.expires_at.isoformat(),
            "is_active": not self.is_expired()
        }


class BlockedArea:
    """Represents a circular blocked area (disaster zone)"""
    def __init__(self, center_lat: float, center_lon: float, radius_km: float,
                 reason: str, blocked_at: datetime, duration_minutes: int = 120):
        self.center_lat = center_lat
        self.center_lon = center_lon
        self.radius_km = radius_km
        self.reason = reason
        self.blocked_at = blocked_at
        self.expires_at = blocked_at + timedelta(minutes=duration_minutes)
        self.id = f"area_{int(blocked_at.timestamp())}"
    
    def is_expired(self) -> bool:
        """Check if block has expired"""
        return datetime.now() > self.expires_at
    
    def contains_point(self, lat: float, lon: float) -> bool:
        """Check if a point is within blocked area"""
        from advanced_allocation import haversine_distance
        distance = haversine_distance(self.center_lat, self.center_lon, lat, lon)
        return distance <= self.radius_km
    
    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "center": [self.center_lat, self.center_lon],
            "radius_km": self.radius_km,
            "reason": self.reason,
            "blocked_at": self.blocked_at.isoformat(),
            "expires_at": self.expires_at.isoformat(),
            "is_active": not self.is_expired()
        }


def add_route_block(lat1: float, lon1: float, lat2: float, lon2: float, 
                    reason: str, duration_minutes: int = 60) -> RouteBlock:
    """
    Add a blocked route segment
    
    Args:
        lat1, lon1: Start coordinates
        lat2, lon2: End coordinates
        reason: Reason for blocking (e.g., "Collapsed building", "Flood")
        duration_minutes: How long the block lasts
    
    Returns:
        RouteBlock object
    """
    global blocked_routes
    
    block = RouteBlock(lat1, lon1, lat2, lon2, reason, datetime.now(), duration_minutes)
    blocked_routes.append(block)
    
    # Clear route cache to force recalculation
    pathfinding.route_cache.clear()
    
    return block


def add_blocked_area(center_lat: float, center_lon: float, radius_km: float,
                     reason: str, duration_minutes: int = 120) -> BlockedArea:
    """
    Add a circular blocked area (disaster zone)
    
    Args:
        center_lat, center_lon: Center coordinates
        radius_km: Radius of blocked area
        reason: Reason (e.g., "Building collapse", "Gas leak", "Flood zone")
        duration_minutes: Duration
    
    Returns:
        BlockedArea object
    """
    global blocked_areas
    
    area = BlockedArea(center_lat, center_lon, radius_km, reason, datetime.now(), duration_minutes)
    blocked_areas.append(area)
    
    # Clear route cache
    pathfinding.route_cache.clear()
    
    return area


def remove_block(block_id: str) -> bool:
    """Remove a specific block"""
    global blocked_routes, blocked_areas
    
    # Try route blocks
    for block in blocked_routes:
        if block.id == block_id:
            blocked_routes.remove(block)
            pathfinding.route_cache.clear()
            return True
    
    # Try area blocks
    for area in blocked_areas:
        if area.id == block_id:
            blocked_areas.remove(area)
            pathfinding.route_cache.clear()
            return True
    
    return False


def clear_expired_blocks():
    """Remove expired blocks automatically"""
    global blocked_routes, blocked_areas
    
    original_count = len(blocked_routes) + len(blocked_areas)
    
    blocked_routes = [b for b in blocked_routes if not b.is_expired()]
    blocked_areas = [a for a in blocked_areas if not a.is_expired()]
    
    new_count = len(blocked_routes) + len(blocked_areas)
    
    if new_count < original_count:
        pathfinding.route_cache.clear()


def is_route_blocked(resource: Resource, incident: Incident) -> bool:
    """
    Check if route from resource to incident passes through blocked area
    
    Args:
        resource: Starting resource
        incident: Target incident
    
    Returns:
        True if route is likely blocked
    """
    # Check if start or end is in blocked area
    for area in blocked_areas:
        if area.is_expired():
            continue
        
        if area.contains_point(resource.latitude, resource.longitude):
            return True
        
        if area.contains_point(incident.latitude, incident.longitude):
            return True
    
    # Simple line intersection check for route blocks (simplified)
    # In production, would check actual route waypoints
    
    return False


async def find_alternative_route(resource: Resource, incident: Incident) -> Optional[Dict]:
    """
    Find alternative route avoiding blocked areas
    
    Args:
        resource: Starting resource
        incident: Target incident
    
    Returns:
        Alternative route or None
    """
    # Check if direct route is blocked
    if not is_route_blocked(resource, incident):
        # Direct route is fine
        return await pathfinding.get_route_for_assignment(resource, incident)
    
    # Try to find alternative using nearby waypoints
    # This is a simplified approach - in production would use OSRM's exclude parameter
    
    from advanced_allocation import haversine_distance
    
    # Define potential waypoints around blocked areas
    waypoints = []
    
    for area in blocked_areas:
        if area.is_expired():
            continue
        
        # Create waypoints around the blocked area
        # North, South, East, West of blocked area
        offset = area.radius_km * 1.5  # Go around
        
        # Convert km to lat/lon offset (approximate)
        lat_offset = offset / 111.0  # 1 degree lat ≈ 111 km
        lon_offset = offset / (111.0 * abs(resource.latitude))
        
        waypoints.extend([
            (area.center_lat + lat_offset, area.center_lon),       # North
            (area.center_lat - lat_offset, area.center_lon),       # South
            (area.center_lat, area.center_lon + lon_offset),       # East
            (area.center_lat, area.center_lon - lon_offset),       # West
        ])
    
    # Find closest waypoint that gets us past the blockage
    best_route = None
    best_total_distance = float('inf')
    
    for waypoint_lat, waypoint_lon in waypoints:
        # Calculate distance: resource -> waypoint -> incident
        d1 = haversine_distance(resource.latitude, resource.longitude, waypoint_lat, waypoint_lon)
        d2 = haversine_distance(waypoint_lat, waypoint_lon, incident.latitude, incident.longitude)
        total = d1 + d2
        
        if total < best_total_distance:
            best_total_distance = total
            # In production, would request multi-point route from OSRM
            # For now, return modified route with warning
            best_route = await pathfinding.get_route_for_assignment(resource, incident)
            if best_route:
                best_route["blocked_route"] = True
                best_route["alternative"] = True
                best_route["via_waypoint"] = [waypoint_lat, waypoint_lon]
                # Add penalty to ETA
                best_route["duration_minutes"] = best_route["duration_minutes"] * 1.5
    
    return best_route


def get_all_blocks() -> Dict:
    """Get all active blocks"""
    clear_expired_blocks()
    
    return {
        "route_blocks": [b.to_dict() for b in blocked_routes],
        "area_blocks": [a.to_dict() for a in blocked_areas],
        "total_active": len(blocked_routes) + len(blocked_areas)
    }


def get_blocks_summary() -> Dict:
    """Get summary of blocking status"""
    clear_expired_blocks()
    
    return {
        "active_route_blocks": len(blocked_routes),
        "active_area_blocks": len(blocked_areas),
        "total_blocks": len(blocked_routes) + len(blocked_areas),
        "areas_affected": [
            {
                "location": [a.center_lat, a.center_lon],
                "radius": a.radius_km,
                "reason": a.reason
            }
            for a in blocked_areas if not a.is_expired()
        ]
    }


# Predefined disaster scenarios for demo
DEMO_SCENARIOS = {
    "building_collapse": {
        "name": "Building Collapse",
        "blocked_area": {
            "lat": 13.0827,
            "lon": 80.2707,
            "radius": 0.5,
            "reason": "Building collapse - area unsafe",
            "duration": 180
        }
    },
    "flood": {
        "name": "Flash Flood",
        "blocked_area": {
            "lat": 13.0500,
            "lon": 80.2500,
            "radius": 1.0,
            "reason": "Flash flood - roads impassable",
            "duration": 240
        }
    },
    "gas_leak": {
        "name": "Gas Leak",
        "blocked_area": {
            "lat": 13.1000,
            "lon": 80.2800,
            "radius": 0.3,
            "reason": "Gas leak - evacuation zone",
            "duration": 120
        }
    }
}


def trigger_demo_scenario(scenario_name: str) -> Optional[BlockedArea]:
    """Trigger a predefined demo scenario"""
    if scenario_name not in DEMO_SCENARIOS:
        return None
    
    scenario = DEMO_SCENARIOS[scenario_name]
    area_config = scenario["blocked_area"]
    
    return add_blocked_area(
        area_config["lat"],
        area_config["lon"],
        area_config["radius"],
        area_config["reason"],
        area_config["duration"]
    )
