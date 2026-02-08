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


# Initial resource pool - distributed across Chennai city
INITIAL_RESOURCES = [
    # Ambulances - Spread across city
    Resource(id="AMB-001", type="ambulance", latitude=13.0878, longitude=80.2785, available=True),  # T Nagar
    Resource(id="AMB-002", type="ambulance", latitude=13.0475, longitude=80.2200, available=True),  # Guindy
    Resource(id="AMB-003", type="ambulance", latitude=13.0569, longitude=80.2425, available=True),  # Saidapet
    Resource(id="AMB-004", type="ambulance", latitude=12.9916, longitude=80.2336, available=True),  # Adyar
    Resource(id="AMB-005", type="ambulance", latitude=13.1067, longitude=80.2761, available=True),  # Anna Nagar
    
    # Fire Trucks - Strategic locations
    Resource(id="FIRE-001", type="fire_truck", latitude=13.0850, longitude=80.2100, available=True),  # Kodambakkam
    Resource(id="FIRE-002", type="fire_truck", latitude=13.0200, longitude=80.2575, available=True),  # Velachery
    Resource(id="FIRE-003", type="fire_truck", latitude=13.0732, longitude=80.2609, available=True),  # Nungambakkam
    Resource(id="FIRE-004", type="fire_truck", latitude=12.9800, longitude=80.2200, available=True),  # Kotturpuram
    
    # Police Units - Distributed coverage
    Resource(id="POL-001", type="police", latitude=13.0620, longitude=80.2489, available=True),  # Teynampet
    Resource(id="POL-002", type="police", latitude=13.0400, longitude=80.2300, available=True),  # Little Mount
    Resource(id="POL-003", type="police", latitude=13.1000, longitude=80.2500, available=True),  # Kilpauk
    Resource(id="POL-004", type="police", latitude=13.0100, longitude=80.2450, available=True),  # Taramani
]
