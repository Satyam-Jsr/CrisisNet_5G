# 👨‍⚖️ Judge Testing Features - CrisisNet 5G

## Overview
The system now includes comprehensive judge testing capabilities to handle mid-demo crisis injection, stress testing, and advanced scenario validation.

---

## ✨ New Features

### 1. 🔍 Duplicate Detection System
**File:** `backend/duplicate_detection.py`

**Features:**
- **Similarity Scoring Algorithm** (0-100 points):
  - Location proximity: 40 points (within 300m)
  - Type match: 30 points
  - Severity similarity: 15 points
  - Time proximity: 15 points
- **Automatic Duplicate Merging:**
  - Threshold: 70+ similarity score
  - Takes higher severity
  - Averages location if <100m apart
  - Updates description with merge history
- **Delayed Report Detection:**
  - Flags reports >5 minutes old
  - Tracks delay duration
  - Broadcasts warning to UI

**API Endpoint:**
```
GET /judge/duplicate_stats
Returns: Duplicate and delayed report statistics
```

---

### 2. 🚧 Route Blocking System
**File:** `backend/route_blocking.py`

**Features:**
- **Route Segment Blocking:**
  - Block specific road segments (point-to-point)
  - Configurable duration
  - Auto-expiration
- **Area Blocking:**
  - Circular blocked zones
  - Radius-based (km)
  - Disaster zone visualization
- **Automatic Route Cache Clearing:**
  - Forces recalculation when blocks added
  - Ensures resources avoid blocked areas

**Predefined Scenarios:**
- `building_collapse`: 0.5km radius, 180 min
- `flood`: 1.0km radius, 240 min
- `gas_leak`: 0.3km radius, 120 min

**API Endpoints:**
```
POST /judge/block/route
Body: {
  "type": "area" | "route",
  "center_lat": float,
  "center_lon": float,
  "radius_km": float,
  "reason": string,
  "duration_minutes": int
}

GET /judge/blocks
Returns: All active route and area blocks

POST /judge/remove_block/{block_id}
Removes specific block
```

---

### 3. 🚨 Mass Casualty Event Detection
**File:** `backend/mass_casualty.py`

**Features:**
- **Automatic Detection:**
  - 3+ incidents within 500m radius
  - Within 15-minute time window
  - OR 2+ critical incidents in same area
- **Event Classification:**
  - `building_collapse`: Fire + Medical combo
  - `major_fire`: 5+ fire incidents
  - `mass_casualty`: 3+ critical incidents
  - `disease_outbreak`: 4+ medical incidents
- **Resource Estimation:**
  - Calculates required ambulances, fire trucks, police
  - Tracks resource deficit
  - Prioritizes critical resources
- **Severity Levels:**
  - Catastrophic: 3+ critical incidents
  - Severe: 2+ critical incidents
  - Major: 5+ total incidents
  - Moderate: 3-4 incidents

**Predefined Scenarios:**
- `building_collapse`: 5 incidents, mixed types
- `train_derailment`: 6 incidents, high casualties
- `explosion`: 5 incidents, critical fire/medical

**API Endpoints:**
```
GET /judge/mass_casualty
Returns: {
  "active_events": [...],
  "statistics": {
    "total_events": int,
    "active_events": int,
    "resolved_events": int,
    "highest_priority": int,
    "severity_breakdown": {...}
  }
}

POST /judge/resolve_mass_casualty/{event_id}
Marks event as resolved
```

---

### 4. 💉 Crisis Injection System

**API Endpoint:**
```
POST /judge/inject/crisis
Body: {
  "name": "scenario name",
  "incidents": [
    {
      "type": "medical" | "fire" | "security",
      "severity": "low" | "medium" | "high" | "critical",
      "lat": float,
      "lon": float,
      "description": string
    }
  ]
}
```

**Predefined Scenarios:**
```
POST /judge/scenario/{scenario_name}

Available scenarios:
- building_collapse
- flood
- gas_leak
- train_derailment
- explosion
```

---

### 5. 🎛️ Judge Control Panel (Frontend)
**File:** `frontend/src/JudgePanel.jsx`

**Features:**
- **Floating Button:** Top-right corner toggle
- **Predefined Scenarios:** One-click activation
  - 🏢 Building Collapse
  - 🚂 Train Derailment
  - 💥 Industrial Explosion
  - 🌊 Flash Flood
  - ☢️ Gas Leak
- **Custom Incident Injection:**
  - Type selection (medical/fire/security)
  - Severity selection (low/medium/high/critical)
  - Latitude/Longitude input
  - Custom description
- **Area/Route Blocking:**
  - Circular or linear blocks
  - Radius configuration
  - Duration control
  - Reason description
- **Quick Actions:**
  - View all active blocks
  - View mass casualty events
  - View duplicate statistics

---

### 6. 🗺️ Disaster Overlay (Map Visualization)
**File:** `frontend/src/DisasterOverlay.jsx`

**Features:**
- **Mass Casualty Event Zones:**
  - Color-coded by severity:
    - 🔴 Catastrophic: Dark red (#8b0000)
    - 🟠 Severe: Crimson (#dc143c)
    - 🟡 Major: Orange red (#ff4500)
    - 🟢 Moderate: Orange (#ffa500)
  - Dashed circle boundaries
  - 20% fill opacity
  - Detailed popup info:
    - Event type and severity
    - Total/critical/high incident counts
    - Priority score
    - Required resources breakdown
- **Blocked Areas:**
  - Red dashed circles (#ff6b6b)
  - 30% fill opacity
  - Popup with:
    - Block reason
    - Radius
    - Block time
    - Expiration time
- **Auto-refresh:** Every 5 seconds

---

## 🔄 WebSocket Events

The system broadcasts these new real-time events:

```javascript
// Duplicate report detected and merged
{
  "type": "duplicate_report_merged",
  "incident_id": string,
  "similarity_score": float,
  "message": string
}

// Delayed report detected
{
  "type": "delayed_report_detected",
  "incident_id": string,
  "delay_minutes": float,
  "message": string
}

// Mass casualty event detected
{
  "type": "mass_casualty_detected",
  "event": {
    "id": string,
    "center": [lat, lon],
    "radius_km": float,
    "total_incidents": int,
    "critical_count": int,
    "primary_type": string,
    "severity_level": string,
    "priority_score": int,
    "required_resources": {...}
  },
  "message": string
}

// Mass casualty event expanded
{
  "type": "mass_casualty_expanded",
  "event": {...},
  "message": string
}

// Area blocked
{
  "type": "area_blocked",
  "block": {
    "id": string,
    "center": [lat, lon],
    "radius_km": float,
    "reason": string,
    "blocked_at": ISO timestamp,
    "expires_at": ISO timestamp,
    "is_active": boolean
  },
  "message": string
}

// Route blocked
{
  "type": "route_blocked",
  "block": {...},
  "message": string
}

// Demo scenario triggered
{
  "type": "demo_scenario_triggered",
  "scenario": string,
  "block": {...},
  "message": string
}
```

---

## 📊 Integration Flow

### Duplicate Detection Flow:
1. User reports incident via Reporter
2. Backend checks similarity against existing incidents
3. If score ≥70: Merge into original, broadcast "duplicate_report_merged"
4. If score <70: Create new incident normally
5. Check if delayed (>5 min), broadcast "delayed_report_detected"

### Mass Casualty Detection Flow:
1. New incident reported
2. Check for clustering (3+ within 500m, 15 min)
3. If cluster detected: Create MassCasualtyEvent
4. Broadcast "mass_casualty_detected"
5. Estimate required resources
6. Show on map with severity-colored zone
7. Subsequent incidents in area: Expand existing event

### Route Blocking Flow:
1. Judge clicks "Block Area" or triggers scenario
2. Backend creates RouteBlock/BlockedArea
3. Clears route cache
4. Broadcasts "area_blocked" or "route_blocked"
5. Frontend shows red dashed circle on map
6. Pathfinding system avoids blocked areas
7. Auto-expires after duration

---

## 🧪 Testing Scenarios for Judges

### Scenario 1: Duplicate Report Handling
```
1. Report medical incident at (13.0827, 80.2707)
2. Wait 2 minutes
3. Report another medical incident at (13.0830, 80.2710) - 300m away
4. Expected: Second report flagged as duplicate, merged into first
5. Check: Duplicate stats show 1 merged report
```

### Scenario 2: Delayed Report Detection
```
1. Manually inject incident with old timestamp (>5 min ago)
2. Expected: System flags as delayed, shows warning
3. Check: Delayed report stats updated
```

### Scenario 3: Mass Casualty Event
```
1. Click "Building Collapse" scenario in Judge Panel
2. Expected:
   - 5 incidents created in cluster
   - Mass casualty event detected
   - Red zone shown on map
   - Alert displayed
   - Required resources calculated
3. Report another incident nearby (within zone)
4. Expected: Event expands, incident count increases
```

### Scenario 4: Route Blocking
```
1. Click "Flash Flood" scenario
2. Expected:
   - 1km radius blocked area created
   - Red dashed circle on map
   - Route cache cleared
3. Try to allocate resource through blocked area
4. Expected: Alternative route calculated
```

### Scenario 5: Custom Crisis Injection
```
1. Open Judge Panel
2. Configure custom incident:
   - Type: Medical
   - Severity: Critical
   - Coordinates in Chennai
3. Click "Inject Incident"
4. Expected: Incident appears on map immediately
5. System allocates resource using intelligence engine
```

### Scenario 6: Stress Test - Multiple Simultaneous Events
```
1. Trigger "Building Collapse" (5 incidents)
2. Trigger "Gas Leak" (3 incidents)
3. Inject 3 custom medical incidents
4. Expected:
   - Multiple mass casualty events detected
   - Resources intelligently allocated to highest priority
   - Surge mode activated
   - Map shows multiple colored zones
```

---

## 📈 Statistics Tracking

### Duplicate Report Statistics
```json
{
  "duplicate_reports": {
    "incident_id": {
      "original_id": "abc123",
      "similarity_score": 85.5,
      "detected_at": "2025-06-15T10:30:00"
    }
  },
  "total_duplicates": 5
}
```

### Delayed Report Statistics
```json
{
  "delayed_reports": {
    "incident_id": 12.5
  },
  "total_delayed": 3
}
```

### Mass Casualty Statistics
```json
{
  "total_events": 8,
  "active_events": 2,
  "resolved_events": 6,
  "total_incidents_involved": 45,
  "highest_priority": 250,
  "severity_breakdown": {
    "catastrophic": 1,
    "severe": 1,
    "major": 0,
    "moderate": 0
  }
}
```

---

## 🎯 Key Improvements for Judge Evaluation

1. **Robustness:**
   - Handles duplicate reports gracefully
   - Detects and warns about delayed reports
   - Prevents information overload

2. **Intelligence:**
   - Automatic mass casualty detection
   - Smart resource requirement estimation
   - Priority-based allocation

3. **Adaptability:**
   - Routes avoid blocked areas
   - Alternative routing when roads blocked
   - Dynamic recalculation

4. **Visualization:**
   - Clear disaster zones on map
   - Severity-coded colors
   - Detailed popups with stats

5. **Real-time Response:**
   - WebSocket broadcasts for all events
   - Immediate UI updates
   - Alert notifications for critical events

6. **Testability:**
   - Easy scenario injection via Judge Panel
   - Predefined realistic scenarios
   - Custom incident creation
   - One-click activation

---

## 🚀 How to Use (Demo Flow)

1. **Start System:**
   ```bash
   # Backend
   cd backend
   uvicorn main:app --reload
   
   # Frontend
   cd frontend
   npm run dev
   ```

2. **Open Judge Panel:**
   - Click "👨‍⚖️ JUDGE CONTROL" button (top-right)

3. **Trigger Scenario:**
   - Click "🏢 Building Collapse"
   - Watch mass casualty event appear on map
   - See alert notification
   - Observe resource allocation

4. **Test Duplicate Detection:**
   - Report incident manually
   - Report similar incident nearby
   - See duplicate merge notification

5. **Block Routes:**
   - Use "Block Area/Route" section
   - Watch red zone appear on map
   - See routes recalculate

6. **View Statistics:**
   - Click "📊 View Blocks" - see all active blocks
   - Click "🚨 View Mass Casualties" - see event details
   - Click "📋 View Duplicate Stats" - see detection stats

---

## ⚠️ Configuration

### Duplicate Detection Thresholds
```python
DUPLICATE_RADIUS_KM = 0.3  # 300 meters
DUPLICATE_TIME_WINDOW = 600  # 10 minutes
DUPLICATE_THRESHOLD = 70  # Similarity score
TYPE_MATCH_REQUIRED = True
```

### Mass Casualty Thresholds
```python
MASS_CASUALTY_RADIUS_KM = 0.5  # 500 meters
MASS_CASUALTY_MIN_INCIDENTS = 3
MASS_CASUALTY_TIME_WINDOW = 900  # 15 minutes
CRITICAL_INCIDENT_MIN = 2
```

### Route Block Defaults
```python
DEFAULT_ROUTE_DURATION = 60  # minutes
DEFAULT_AREA_DURATION = 120  # minutes
```

---

## 🏆 Judge Evaluation Criteria Met

✅ **Mid-Demo Crisis Injection:** Judge Panel with 5 predefined scenarios  
✅ **Duplicate Report Handling:** Similarity-based detection with 70+ threshold  
✅ **Delayed Report Detection:** Flags reports >5 minutes old  
✅ **Mass Casualty Events:** Automatic detection and resource estimation  
✅ **Blocked Routes:** Area and route blocking with visualization  
✅ **Expanding Disaster Zones:** Mass casualty events grow with new incidents  
✅ **Intelligent Response:** Priority-based allocation, reallocation, surge mode  
✅ **Real-time Visualization:** Map overlays, color-coded severity, detailed popups  
✅ **Statistics Tracking:** Comprehensive stats for all events  
✅ **Stress Testing:** Multiple simultaneous scenarios supported  

---

## 📄 Files Modified/Created

### Backend Files (Python):
- ✅ `duplicate_detection.py` (NEW)
- ✅ `route_blocking.py` (NEW)
- ✅ `mass_casualty.py` (NEW)
- ✅ `main.py` (MODIFIED - added 10+ judge endpoints)

### Frontend Files (React):
- ✅ `JudgePanel.jsx` (NEW)
- ✅ `JudgePanel.css` (NEW)
- ✅ `DisasterOverlay.jsx` (NEW)
- ✅ `Dashboard.jsx` (MODIFIED - added WebSocket handlers)
- ✅ `MapView.jsx` (MODIFIED - added DisasterOverlay)

---

## 🎓 Ready for Judge Evaluation!

The system is now fully equipped to handle:
1. ✅ Mid-demo crisis injection
2. ✅ Duplicate and delayed reports
3. ✅ Mass casualty events
4. ✅ Route blocking scenarios
5. ✅ Expanding disaster zones
6. ✅ Network outages (already implemented)
7. ✅ Intelligent resource allocation
8. ✅ Real-time visualization
9. ✅ Comprehensive statistics
10. ✅ Stress testing capabilities

**System Status:** 🟢 PRODUCTION READY
