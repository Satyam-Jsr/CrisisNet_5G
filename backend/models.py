"""
Data models for CrisisNet 5G
Defines Incident and Resource structures
"""

from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class Incident(BaseModel):
    """Represents a crisis incident reported from the field"""
    id: Optional[str] = None
    type: str  # Fire, Accident, Flood, etc.
    severity: int  # 1-5 scale
    latitude: float
    longitude: float
    timestamp: Optional[datetime] = None
    assigned_resource_id: Optional[str] = None
    status: str = "pending"  # pending, assigned, resolved


class Resource(BaseModel):
    """Represents an emergency response resource"""
    id: str
    type: str  # ambulance, fire_truck
    latitude: float
    longitude: float
    available: bool = True


class NetworkMode(BaseModel):
    """Network simulation mode"""
    mode: str  # good, degraded, offline


# Initial resource pool - expanded for better distribution
INITIAL_RESOURCES = [
    # Ambulances
    Resource(id="AMB-001", type="ambulance", latitude=13.0110, longitude=80.2350, available=True),
    Resource(id="AMB-002", type="ambulance", latitude=13.0250, longitude=80.2500, available=True),
    Resource(id="AMB-003", type="ambulance", latitude=13.0050, longitude=80.2200, available=True),
    Resource(id="AMB-004", type="ambulance", latitude=13.0400, longitude=80.2650, available=True),
    
    # Fire Trucks
    Resource(id="FIRE-001", type="fire_truck", latitude=13.0180, longitude=80.2420, available=True),
    Resource(id="FIRE-002", type="fire_truck", latitude=13.0080, longitude=80.2300, available=True),
    Resource(id="FIRE-003", type="fire_truck", latitude=13.0320, longitude=80.2580, available=True),
    
    # Police Units
    Resource(id="POL-001", type="police", latitude=13.0150, longitude=80.2380, available=True),
    Resource(id="POL-002", type="police", latitude=13.0280, longitude=80.2520, available=True),
]
