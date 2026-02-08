"""
CrisisNet 5G - FastAPI Backend
Main application with endpoints and WebSocket support
"""

from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime
import uuid
import json
import asyncio
from typing import List, Dict

from models import Incident, Resource, NetworkMode, INITIAL_RESOURCES
from allocation import allocate_resource
from advanced_allocation import allocate_with_priority, get_resource_utilization
import network_sim
import intelligence_engine as intel
import pathfinding
import duplicate_detection
import route_blocking
import mass_casualty

# Initialize FastAPI app
app = FastAPI(title="CrisisNet 5G", version="1.0.0")

# CORS middleware for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory storage (use database in production)
incidents: List[Incident] = []
resources: List[Resource] = [r.model_copy() for r in INITIAL_RESOURCES]

# Store initial resource positions for restoration after resolution
initial_positions = {r.id: (r.latitude, r.longitude) for r in INITIAL_RESOURCES}

# Cache routes when first calculated (before resource moves)
route_cache: Dict[str, Dict] = {}

# WebSocket connection manager
class ConnectionManager:
    """Manages WebSocket connections for real-time updates"""
    
    def __init__(self):
        self.active_connections: List[WebSocket] = []
    
    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)
    
    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)
    
    async def broadcast(self, message: dict):
        """Broadcast message to all connected clients"""
        # Apply network delay simulation
        await network_sim.apply_network_delay()
        
        # Check if network is available
        if not network_sim.is_network_available():
            # Queue message for later delivery
            network_sim.queue_for_offline(message)
            return
        
        # Send to all connected clients
        disconnected = []
        for connection in self.active_connections:
            try:
                await connection.send_json(message)
            except:
                disconnected.append(connection)
        
        # Clean up disconnected clients
        for conn in disconnected:
            self.active_connections.remove(conn)


manager = ConnectionManager()


@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "status": "online",
        "system": "CrisisNet 5G",
        "network_mode": network_sim.get_network_mode()
    }


@app.post("/report")
async def report_incident(incident: Incident):
    """
    Report a new incident from the field
    Applies network simulation (degraded delay, offline rejection)
    
    Args:
        incident: Incident data from mobile reporter
    
    Returns:
        Created incident with assignment details
    """
    try:
        # Check network availability first
        if not network_sim.is_network_available():
            # In offline mode, reject with 503 so frontend can queue
            raise HTTPException(
                status_code=503,
                detail="Network offline - report will be queued for retry"
            )
        
        # Apply network delay for degraded mode
        await network_sim.apply_network_delay()
        
        # Generate unique ID and timestamp
        incident.id = str(uuid.uuid4())[:8]
        incident.timestamp = datetime.now()
        
        # Check for duplicate report
        duplicate = duplicate_detection.detect_duplicate(incident, incidents)
        if duplicate:
            matched_incident, similarity_score = duplicate
            # Merge the duplicate
            merged = duplicate_detection.merge_duplicate_incidents(matched_incident, incident)
            
            # Update the original incident
            matched_incident.severity = merged.severity
            matched_incident.latitude = merged.latitude
            matched_incident.longitude = merged.longitude
            # Note: description field removed from model
            
            # Record statistics
            duplicate_detection.duplicate_reports[incident.id] = {
                "original_id": matched_incident.id,
                "similarity_score": similarity_score,
                "detected_at": datetime.now()
            }
            
            # Broadcast duplicate detection
            await manager.broadcast(json.dumps({
                "type": "duplicate_report_merged",
                "incident_id": matched_incident.id,
                "similarity_score": similarity_score,
                "message": f"Duplicate report merged into incident {matched_incident.id}"
            }))
            
            return {
                "id": incident.id,
                "status": "duplicate",
                "merged_into": matched_incident.id,
                "similarity_score": similarity_score,
                "message": "Duplicate report detected and merged"
            }
        
        # Check for delayed report
        is_delayed, delay_minutes = duplicate_detection.detect_delayed_report(incident)
        if is_delayed:
            duplicate_detection.delayed_reports[incident.id] = delay_minutes
            # Notify about delayed report
            await manager.broadcast(json.dumps({
                "type": "delayed_report_detected",
                "incident_id": incident.id,
                "delay_minutes": delay_minutes,
                "message": f"Delayed report: {delay_minutes:.1f} minutes old"
            }))
        
        # Register incident for surge detection
        intel.register_incident_timestamp()
        
        # Check for mass casualty event
        mass_casualty_event = mass_casualty.detect_mass_casualty_event(incidents + [incident])
        if mass_casualty_event:
            mass_casualty.add_mass_casualty_event(mass_casualty_event)
            await manager.broadcast(json.dumps({
                "type": "mass_casualty_detected",
                "event": mass_casualty_event.to_dict(),
                "message": f"MASS CASUALTY EVENT: {mass_casualty_event.primary_type} - {mass_casualty_event.total_incidents} incidents"
            }))
        else:
            # Check if should expand existing event
            existing_event = mass_casualty.check_expand_existing_event(incident)
            if existing_event:
                existing_event.add_incident(incident)
                await manager.broadcast(json.dumps({
                    "type": "mass_casualty_expanded",
                    "event": existing_event.to_dict(),
                    "message": f"Mass casualty event expanded to {existing_event.total_incidents} incidents"
                }))
        
        # Check for surge mode
        is_surge = intel.check_surge_mode(incidents)
        
        # Detect incident clustering
        cluster_id = intel.detect_incident_cluster(incident, incidents)
        if cluster_id:
            intel.add_incident_to_cluster(incident.id, cluster_id)
        
        # Handle critical incidents with dynamic reallocation
        assignment = None
        allocation_reason = "Standard allocation"
        
        if incident.severity >= intel.CRITICAL_SEVERITY:
            # Try to reallocate from lower priority incident
            reallocation = intel.dynamic_reallocation(incident, incidents, resources)
            
            if reallocation:
                resource, old_incident, reason = reallocation
                
                # Free up the resource from old incident
                old_incident.assigned_resource_id = None
                old_incident.status = "pending"
                
                # Assign to critical incident
                resource.available = False
                incident.assigned_resource_id = resource.id
                incident.status = "assigned"
                allocation_reason = reason
                
                assignment = {
                    "assigned_resource_id": resource.id,
                    "resource_type": resource.type,
                    "distance": intel.haversine_distance(
                        incident.latitude, incident.longitude,
                        resource.latitude, resource.longitude
                    ),
                    "reason": reason,
                    "reallocation": True,
                    "preempted_incident": old_incident.id
                }
        
        # If no critical reallocation, use standard allocation
        if not assignment:
            # Get pending incidents for priority calculation
            pending = [i for i in incidents if i.status == 'pending']
            
            # Calculate network mode
            network_mode = network_sim.get_network_mode()
            
            # Try advanced allocation with intelligence
            available_resources = [r for r in resources if r.available and not intel.is_resource_on_cooldown(r.id)]
            
            if available_resources:
                # Calculate scores for all available resources
                scores = []
                for resource in available_resources:
                    score, reason = intel.calculate_allocation_score_with_reason(
                        incident, resource, network_mode, is_surge
                    )
                    scores.append((score, resource, reason))
                
                # Sort by score (lower is better)
                scores.sort(key=lambda x: x[0])
                
                if scores:
                    best_score, best_resource, reason = scores[0]
                    
                    # Assign resource
                    best_resource.available = False
                    incident.assigned_resource_id = best_resource.id
                    incident.status = "assigned"
                    allocation_reason = reason
                    
                    # Set cooldown
                    intel.set_resource_cooldown(best_resource.id)
                    
                    assignment = {
                        "assigned_resource_id": best_resource.id,
                        "resource_type": best_resource.type,
                        "distance": intel.haversine_distance(
                            incident.latitude, incident.longitude,
                            best_resource.latitude, best_resource.longitude
                        ),
                        "reason": reason,
                        "score": best_score,
                        "surge_mode": is_surge,
                        "cluster_id": cluster_id
                    }
            
            # Fallback to basic allocation if no intelligent assignment
            if not assignment:
                assignment = allocate_resource(incident, resources)
                if assignment:
                    incident.assigned_resource_id = assignment["assigned_resource_id"]
                    incident.status = "assigned"
                    allocation_reason = "Fallback allocation"
        
        if not assignment:
            incident.status = "pending"
        
        # Store allocation reason
        intel.set_allocation_reason(incident.id, allocation_reason)
        
        # Store incident
        incidents.append(incident)
        
        # Calculate route if resource assigned
        route_info = None
        if assignment and incident.assigned_resource_id:
            assigned_resource = next((r for r in resources if r.id == incident.assigned_resource_id), None)
            if assigned_resource:
                try:
                    route_info = await pathfinding.get_route_for_assignment(assigned_resource, incident)
                    if not route_info:
                        # Fallback to ETA estimate
                        route_info = await pathfinding.calculate_eta(assigned_resource, incident)
                    
                    # Cache the route for later retrieval
                    if route_info:
                        route_key = f"{assigned_resource.id}->{incident.id}"
                        route_cache[route_key] = {
                            "route": route_info,
                            "eta_display": pathfinding.format_eta_display(route_info["duration_minutes"]),
                            "color": pathfinding.get_route_color(route_info["duration_minutes"])
                        }
                    
                    # Move resource to incident location (simulates dispatch)
                    # In a real system, this would update gradually as the resource moves
                    assigned_resource.latitude = incident.latitude
                    assigned_resource.longitude = incident.longitude
                    
                except Exception as e:
                    print(f"Route calculation failed: {e}")
        
        # Prepare broadcast message
        broadcast_data = {
            "type": "new_incident",
            "incident": incident.model_dump(mode='json'),
            "assignment": assignment,
            "route": route_info
        }
        
        # Broadcast to all connected clients
        await manager.broadcast(broadcast_data)
        
        return {
            "success": True,
            "incident": incident,
            "assignment": assignment,
            "route": route_info
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/incidents")
async def get_incidents():
    """
    Retrieve all incidents
    
    Returns:
        List of all incidents
    """
    return {"incidents": incidents}


@app.get("/resources")
async def get_resources():
    """
    Retrieve all resources with utilization metrics
    
    Returns:
        List of all resources with availability status and utilization data
    """
    utilization = get_resource_utilization(resources)
    return {
        "resources": resources,
        "utilization": utilization
    }


@app.post("/network/mode")
async def set_network_mode(network_mode: NetworkMode):
    """
    Change network simulation mode
    Simulates 5G network conditions
    
    Args:
        network_mode: Network mode (good/degraded/offline)
    
    Returns:
        Updated network status
    """
    success = network_sim.set_network_mode(network_mode.mode)
    
    if not success:
        raise HTTPException(
            status_code=400,
            detail="Invalid mode. Use 'good', 'degraded', or 'offline'"
        )
    
    # Broadcast network status change
    await manager.broadcast({
        "type": "network_status",
        "mode": network_mode.mode
    })
    
    # If network restored from offline, sync queued data
    if network_mode.mode != "offline":
        queued_items = network_sim.get_offline_queue()
        if queued_items:
            await manager.broadcast({
                "type": "sync_queued",
                "items": queued_items
            })
            network_sim.clear_offline_queue()
    
    return {
        "success": True,
        "network_mode": network_mode.mode,
        "queued_items": len(network_sim.get_offline_queue())
    }


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    """
    WebSocket endpoint for real-time updates
    Clients connect here to receive live incident and resource updates
    """
    await manager.connect(websocket)
    
    try:
        # Send initial data to new client
        await websocket.send_json({
            "type": "initial_state",
            "incidents": [inc.model_dump(mode='json') for inc in incidents],
            "resources": [res.model_dump() for res in resources],
            "network_mode": network_sim.get_network_mode()
        })
        
        # Keep connection alive
        while True:
            # Receive messages from client (if any)
            data = await websocket.receive_text()
            # Echo back or process as needed
            
    except WebSocketDisconnect:
        manager.disconnect(websocket)


@app.get("/intelligence/status")
async def get_intelligence_status():
    """
    Get comprehensive intelligence system status
    
    Returns:
        System intelligence metrics including surge mode, clusters, etc.
    """
    status = intel.get_system_intelligence_status()
    surge_metrics = intel.get_surge_metrics()
    
    return {
        "intelligence": status,
        "surge": surge_metrics,
        "network_mode": network_sim.get_network_mode(),
        "queue_depth": len(network_sim.get_offline_queue())
    }


@app.post("/incident/{incident_id}/resolve")
async def resolve_incident(incident_id: str):
    """
    Mark an incident as resolved and free up the assigned resource
    
    Args:
        incident_id: ID of the incident to resolve
    
    Returns:
        Updated incident and resource status
    """
    # Find incident
    incident = next((inc for inc in incidents if inc.id == incident_id), None)
    
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")
    
    # Find and free assigned resource
    freed_resource = None
    if incident.assigned_resource_id:
        resource = next((r for r in resources if r.id == incident.assigned_resource_id), None)
        if resource:
            resource.available = True
            intel.clear_resource_cooldown(resource.id)
            
            # Clear cached route for this assignment
            route_key = f"{resource.id}->{incident.id}"
            if route_key in route_cache:
                del route_cache[route_key]
            
            # Restore resource to its original position
            if resource.id in initial_positions:
                original_lat, original_lon = initial_positions[resource.id]
                resource.latitude = original_lat
                resource.longitude = original_lon
            
            freed_resource = resource
    
    # Update incident status
    incident.status = "resolved"
    
    # Broadcast update with resource information
    await manager.broadcast({
        "type": "incident_resolved",
        "incident": incident.model_dump(mode='json'),
        "freed_resource": freed_resource.model_dump(mode='json') if freed_resource else None
    })
    
    return {
        "success": True,
        "incident": incident,
        "freed_resource": incident.assigned_resource_id
    }


@app.get("/incident/{incident_id}/allocation_reason")
async def get_allocation_reason(incident_id: str):
    """
    Get the allocation reasoning for a specific incident
    
    Args:
        incident_id: ID of the incident
    
    Returns:
        Allocation reasoning details
    """
    reason = intel.get_allocation_reason(incident_id)
    
    incident = next((inc for inc in incidents if inc.id == incident_id), None)
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")
    
    return {
        "incident_id": incident_id,
        "allocation_reason": reason,
        "severity": incident.severity,
        "status": incident.status,
        "assigned_resource": incident.assigned_resource_id
    }


# Background task for escalation monitoring
async def escalation_monitor():
    """Background task to check for incidents needing escalation"""
    while True:
        await asyncio.sleep(30)  # Check every 30 seconds
        
        for incident in incidents:
            if incident.status in ["pending", "assigned"]:
                should_escalate, new_severity = intel.check_escalation_needed(incident)
                
                if should_escalate:
                    old_severity = incident.severity
                    incident.severity = new_severity
                    
                    # Broadcast escalation
                    await manager.broadcast({
                        "type": "incident_escalated",
                        "incident": incident.model_dump(mode='json'),
                        "old_severity": old_severity,
                        "new_severity": new_severity
                    })
                    
                    # If escalated to critical, try reallocation
                    if new_severity >= intel.CRITICAL_SEVERITY and incident.status == "assigned":
                        reallocation = intel.dynamic_reallocation(incident, incidents, resources)
                        if reallocation:
                            resource, old_incident, reason = reallocation
                            
                            old_incident.assigned_resource_id = None
                            old_incident.status = "pending"
                            
                            resource.available = False
                            incident.assigned_resource_id = resource.id
                            
                            await manager.broadcast({
                                "type": "resource_reallocated",
                                "from_incident": old_incident.id,
                                "to_incident": incident.id,
                                "resource": resource.id,
                                "reason": reason
                            })


# Start escalation monitor on app startup
@app.on_event("startup")
async def startup_event():
    """Start background tasks on application startup"""
    asyncio.create_task(escalation_monitor())


@app.get("/route/{resource_id}/{incident_id}")
async def get_route_for_incident(resource_id: str, incident_id: str):
    """
    Get optimal route from resource to incident using road network
    
    Args:
        resource_id: ID of the resource
        incident_id: ID of the incident
    
    Returns:
        Route with waypoints, ETA, and turn-by-turn directions
    """
    # Find resource and incident
    resource = next((r for r in resources if r.id == resource_id), None)
    incident = next((i for i in incidents if i.id == incident_id), None)
    
    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found")
    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")
    
    # Get route using OSRM
    route = await pathfinding.get_route_for_assignment(resource, incident)
    
    if not route:
        # Fallback to ETA estimate
        eta = await pathfinding.calculate_eta(resource, incident)
        return {
            "success": False,
            "message": "Road routing unavailable, using straight-line estimate",
            "eta": eta,
            "resource": {"id": resource.id, "type": resource.type},
            "incident": {"id": incident.id, "type": incident.type}
        }
    
    return {
        "success": True,
        "route": route,
        "resource": {
            "id": resource.id,
            "type": resource.type,
            "location": [resource.latitude, resource.longitude]
        },
        "incident": {
            "id": incident.id,
            "type": incident.type,
            "location": [incident.latitude, incident.longitude]
        }
    }


@app.get("/routes/all")
async def get_all_active_routes():
    """
    Get routes for all currently deployed resources
    Returns cached routes calculated from original positions
    
    Returns:
        Dictionary of routes for all active assignments
    """
    # Find all deployed resources and their assignments
    active_routes = {}
    
    for resource in resources:
        if not resource.available:
            # Find assigned incident
            incident = next(
                (i for i in incidents if i.assigned_resource_id == resource.id and i.status != 'resolved'),
                None
            )
            if incident:
                route_key = f"{resource.id}->{incident.id}"
                # Use cached route if available
                if route_key in route_cache:
                    active_routes[route_key] = route_cache[route_key]
    
    return {
        "success": True,
        "routes": active_routes,
        "count": len(active_routes)
    }


@app.post("/route/cache/clear")
async def clear_route_cache_endpoint():
    """
    Clear the route cache (useful after resource relocation)
    
    Returns:
        Success message
    """
    route_cache.clear()
    return {
        "success": True,
        "message": "Route cache cleared",
        "cleared_count": len(route_cache)
    }


# ========== JUDGE TESTING ENDPOINTS ==========
# These endpoints allow judges to inject crisis scenarios during demo

@app.post("/judge/inject/crisis")
async def inject_crisis_scenario(scenario_data: dict):
    """
    Inject a crisis scenario (for judge testing)
    
    Args:
        scenario_data: {
            "incidents": [list of incidents to create],
            "name": "scenario name"
        }
    
    Returns:
        Created incidents
    """
    created_incidents = []
    
    for inc_data in scenario_data.get("incidents", []):
        # Convert severity string to int
        severity_map = {"low": 1, "medium": 2, "high": 3, "critical": 4}
        severity_val = inc_data.get("severity", 3)
        if isinstance(severity_val, str):
            severity_val = severity_map.get(severity_val.lower(), 3)
        
        incident = Incident(
            id=str(uuid.uuid4())[:8],
            type=inc_data["type"],
            severity=severity_val,
            latitude=inc_data["lat"],
            longitude=inc_data["lon"],
            timestamp=datetime.now(),
            status="pending"
        )
        
        incidents.append(incident)
        created_incidents.append(incident)
        
        # Broadcast new incident
        await manager.broadcast(json.dumps({
            "type": "new_incident",
            "incident": incident.model_dump(),
            "message": f"JUDGE INJECTED: {incident.type} incident"
        }))
    
    return {
        "success": True,
        "message": f"Injected {len(created_incidents)} crisis incidents",
        "scenario": scenario_data.get("name", "Unknown"),
        "incidents": [inc.model_dump() for inc in created_incidents]
    }


@app.post("/judge/block/route")
async def block_route(block_data: dict):
    """
    Block a route or area (for judge testing)
    
    Args:
        block_data: {
            "type": "route" or "area",
            "lat1", "lon1", "lat2", "lon2" (for route),
            "center_lat", "center_lon", "radius_km" (for area),
            "reason": "Description",
            "duration_minutes": int
        }
    
    Returns:
        Block information
    """
    if block_data.get("type") == "area":
        block = route_blocking.add_blocked_area(
            block_data["center_lat"],
            block_data["center_lon"],
            block_data["radius_km"],
            block_data["reason"],
            block_data.get("duration_minutes", 120)
        )
        
        # Broadcast blocked area
        await manager.broadcast(json.dumps({
            "type": "area_blocked",
            "block": block.to_dict(),
            "message": f"AREA BLOCKED: {block.reason}"
        }))
        
        return {
            "success": True,
            "message": "Area blocked successfully",
            "block": block.to_dict()
        }
    
    elif block_data.get("type") == "route":
        block = route_blocking.add_route_block(
            block_data["lat1"],
            block_data["lon1"],
            block_data["lat2"],
            block_data["lon2"],
            block_data["reason"],
            block_data.get("duration_minutes", 60)
        )
        
        # Broadcast blocked route
        await manager.broadcast(json.dumps({
            "type": "route_blocked",
            "block": block.to_dict(),
            "message": f"ROUTE BLOCKED: {block.reason}"
        }))
        
        return {
            "success": True,
            "message": "Route blocked successfully",
            "block": block.to_dict()
        }
    
    else:
        raise HTTPException(status_code=400, detail="Invalid block type")


@app.post("/judge/scenario/{scenario_name}")
async def trigger_demo_scenario(scenario_name: str):
    """
    Trigger a predefined demo scenario
    
    Args:
        scenario_name: "building_collapse", "flood", "gas_leak", etc.
    
    Returns:
        Scenario information
    """
    # Trigger route blocking scenario
    if scenario_name in route_blocking.DEMO_SCENARIOS:
        block = route_blocking.trigger_demo_scenario(scenario_name)
        if block:
            await manager.broadcast(json.dumps({
                "type": "demo_scenario_triggered",
                "scenario": scenario_name,
                "block": block.to_dict(),
                "message": f"DEMO SCENARIO: {route_blocking.DEMO_SCENARIOS[scenario_name]['name']}"
            }))
            
            return {
                "success": True,
                "scenario": scenario_name,
                "block": block.to_dict()
            }
    
    # Trigger mass casualty scenario
    if scenario_name in mass_casualty.DEMO_MASS_CASUALTY_SCENARIOS:
        scenario = mass_casualty.DEMO_MASS_CASUALTY_SCENARIOS[scenario_name]
        created_incidents = []
        
        for inc_template in scenario["incidents"]:
            # Convert severity string to int
            severity_map = {"low": 1, "medium": 2, "high": 3, "critical": 4}
            severity_val = inc_template.get("severity", 3)
            if isinstance(severity_val, str):
                severity_val = severity_map.get(severity_val.lower(), 3)
            
            incident = Incident(
                id=str(uuid.uuid4())[:8],
                type=inc_template["type"],
                severity=severity_val,
                latitude=scenario["center"][0] + inc_template["offset"][0],
                longitude=scenario["center"][1] + inc_template["offset"][1],
                timestamp=datetime.now(),
                status="pending"
            )
            incidents.append(incident)
            created_incidents.append(incident)
        
        # Detect mass casualty event
        mce = mass_casualty.detect_mass_casualty_event(incidents)
        if mce:
            mass_casualty.add_mass_casualty_event(mce)
            
            await manager.broadcast(json.dumps({
                "type": "mass_casualty_detected",
                "event": mce.to_dict(),
                "message": f"MASS CASUALTY EVENT: {mce.primary_type}"
            }))
        
        return {
            "success": True,
            "scenario": scenario_name,
            "incidents_created": len(created_incidents),
            "mass_casualty_event": mce.to_dict() if mce else None
        }
    
    raise HTTPException(status_code=404, detail="Scenario not found")


@app.get("/judge/blocks")
async def get_all_blocks():
    """Get all active route blocks and area blocks"""
    return route_blocking.get_all_blocks()


@app.get("/judge/mass_casualty")
async def get_mass_casualty_events():
    """Get all active mass casualty events"""
    return {
        "active_events": mass_casualty.get_active_mass_casualty_events(),
        "statistics": mass_casualty.get_mass_casualty_statistics()
    }


@app.get("/judge/duplicate_stats")
async def get_duplicate_statistics():
    """Get duplicate report statistics"""
    dup_stats = duplicate_detection.get_duplicate_stats()
    delayed_stats = duplicate_detection.get_delayed_report_stats()
    
    return {
        "duplicate_reports": dup_stats,
        "delayed_reports": delayed_stats,
        "total_duplicates": len(dup_stats),
        "total_delayed": len(delayed_stats)
    }


@app.post("/judge/remove_block/{block_id}")
async def remove_block(block_id: str):
    """Remove a specific block"""
    success = route_blocking.remove_block(block_id)
    
    if success:
        await manager.broadcast(json.dumps({
            "type": "block_removed",
            "block_id": block_id,
            "message": "Block removed"
        }))
        return {"success": True, "message": "Block removed"}
    
    raise HTTPException(status_code=404, detail="Block not found")


@app.post("/judge/resolve_mass_casualty/{event_id}")
async def resolve_mass_casualty(event_id: str):
    """Mark mass casualty event as resolved"""
    success = mass_casualty.resolve_mass_casualty_event(event_id)
    
    if success:
        await manager.broadcast(json.dumps({
            "type": "mass_casualty_resolved",
            "event_id": event_id,
            "message": "Mass casualty event resolved"
        }))
        return {"success": True, "message": "Event resolved"}
    
    raise HTTPException(status_code=404, detail="Event not found")


@app.post("/system/reset")
async def reset_system():
    """Reset system - clear all incidents and restore all resources to original positions"""
    global incidents, resources
    
    # Clear all incidents
    incidents.clear()
    
    # Reset resources to original positions and availability
    resources.clear()
    resources.extend([r.model_copy() for r in INITIAL_RESOURCES])
    
    # Clear module states
    duplicate_detection.incident_reports.clear()
    duplicate_detection.delayed_reports.clear()
    route_blocking.active_blocks.clear()
    mass_casualty.mass_casualty_events.clear()
    route_cache.clear()
    
    # Clear intelligence engine caches
    intel.resource_cooldowns.clear()
    intel.allocation_reasons.clear()
    intel.incident_timestamps.clear()
    intel.escalation_timers.clear()
    intel.incident_clusters.clear()
    
    # Broadcast reset
    await manager.broadcast(json.dumps({
        "type": "system_reset",
        "message": "System reset - all data cleared, resources restored"
    }))
    
    return {
        "success": True,
        "message": "System reset complete - resources restored to original positions",
        "incidents_cleared": True,
        "resources_freed": len(resources),
        "timestamp": datetime.now().isoformat()
    }
