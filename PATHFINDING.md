# 🗺️ Pathfinding & Routing System

## Overview
CrisisNet 5G now includes **real road network pathfinding** using OSRM (Open Source Routing Machine). Resources no longer follow straight lines - they use actual roads with turn-by-turn directions!

---

## 🆕 What's New

### Backend Features:
✅ **Real Road Routing** - OSRM integration for actual street paths  
✅ **ETA Calculation** - Accurate arrival times based on vehicle speed  
✅ **Turn-by-Turn Directions** - Step-by-step navigation instructions  
✅ **Vehicle-Specific Speeds** - Ambulance: 60km/h, Fire: 55km/h, Police: 65km/h  
✅ **Route Caching** - Reduces API calls with 5-minute cache  
✅ **Parallel Route Fetching** - Get multiple routes simultaneously  
✅ **Fallback System** - Uses straight-line estimate if routing fails  

### Frontend Features:
✅ **Animated Route Lines** - Color-coded paths on map (green=fast, yellow=moderate, red=slow)  
✅ **Route Waypoints** - Shows exact path along roads  
✅ **ETA Display** - Shows estimated arrival time in popups  
✅ **Distance Display** - Road distance vs. straight-line  
✅ **Start/End Markers** - Visual indicators for route endpoints  
✅ **Auto-refresh** - Routes update every 30 seconds  

---

## 📦 Installation

### Install Required Package:
```powershell
cd "C:\Users\hp\OneDrive\Documents\CrisisNet 5G\backend"
pip install aiohttp
```

### Verify Installation:
```powershell
python -c "import aiohttp; print('aiohttp installed successfully')"
```

---

## 🚀 New API Endpoints

### 1. Get Single Route
```
GET /route/{resource_id}/{incident_id}
```

**Example:**
```
GET http://localhost:8000/route/amb-001/abc123
```

**Response:**
```json
{
  "success": true,
  "route": {
    "distance_km": 3.45,
    "duration_minutes": 5.2,
    "duration_seconds": 312,
    "waypoints": [[13.0827, 80.2707], [13.0830, 80.2710], ...],
    "steps": [
      {
        "instruction": "Turn right onto Anna Salai",
        "distance": 0.5,
        "duration": 45
      }
    ],
    "vehicle_type": "ambulance",
    "vehicle_speed": 60
  },
  "resource": {
    "id": "amb-001",
    "type": "ambulance",
    "location": [13.0827, 80.2707]
  },
  "incident": {
    "id": "abc123",
    "type": "medical",
    "location": [13.0500, 80.2500]
  }
}
```

### 2. Get All Active Routes
```
GET /routes/all
```

**Response:**
```json
{
  "success": true,
  "routes": {
    "amb-001->abc123": {
      "route": { ... },
      "eta_display": "5 min",
      "color": "#10b981"
    }
  },
  "count": 1
}
```

### 3. Clear Route Cache
```
POST /route/cache/clear
```

Useful after resources are relocated.

---

## 🎨 Map Visualization

### Route Colors:
- 🟢 **Green (#10b981)** - ETA < 5 minutes (fast response)
- 🟡 **Orange (#f59e0b)** - ETA 5-15 minutes (moderate)
- 🔴 **Red (#ef4444)** - ETA > 15 minutes (slow/distant)

### Route Types:
1. **Solid Colored Line** - Real road route with waypoints
2. **Dashed Gray Line** - Fallback straight-line (no route available)

### Visual Elements:
- **Route Path** - Thick colored line following roads
- **Start Marker** - Green circle at resource location
- **End Marker** - Red circle at incident location
- **Animated Line** - Subtle animation on route

---

## 📊 Route Information in Popups

When you click an incident marker with an assigned resource, you'll see:

```
🚗 ROUTE INFO
ETA: 5 min
Distance: 3.45 km
Speed: 60 km/h
Via road network
```

### Popup States:
1. **Route Available** - Shows green box with ETA, distance, speed
2. **Loading** - Shows "📍 Calculating route..."
3. **No Route** - Assignment info only (no route box)

---

## 🧪 Testing Pathfinding

### Test Scenario 1: Local Route
```
1. Start backend and frontend
2. Report medical incident at: 13.0500, 80.2500
3. Ambulance assigns automatically
4. Click incident marker on map
5. See route with ETA and distance
6. Observe colored path on map
```

### Test Scenario 2: Multiple Routes
```
1. Report 3 incidents of different types
2. All get assigned to resources
3. Watch map show multiple colored routes
4. Different colors based on ETAs
5. Routes refresh every 30 seconds
```

### Test Scenario 3: Route Cache
```
1. Report incident → route calculated
2. Wait 30 seconds
3. Route refreshes automatically
4. No duplicate API calls (cached)
```

---

## 🔧 Technical Details

### OSRM API:
- **Endpoint:** https://router.project-osrm.org
- **Free:** No API key required
- **Rate Limits:** Reasonable for development
- **Format:** GeoJSON geometry

### Vehicle Speed Adjustments:
The system adjusts OSRM's default travel time based on vehicle type:

```python
VEHICLE_SPEEDS = {
    "ambulance": 60,    # Can use sirens
    "fire_truck": 55,   # Large, slightly slower
    "police": 65        # Fastest response
}
```

**Formula:**
```
adjusted_time = base_time × (base_speed / vehicle_speed)
```

### Route Caching Strategy:
- Cache Key: `{start_lat},{start_lon}-{end_lat},{end_lon}-{vehicle_type}`
- TTL: 5 minutes
- Coordinates rounded to 4 decimal places (~11 meters precision)
- Automatic cleanup on route changes

---

## 🎯 Performance Optimizations

### 1. Parallel Route Fetching
All routes for active assignments fetched simultaneously using `asyncio.gather()`:
```python
results = await asyncio.gather(*tasks)
```

### 2. Smart Caching
Routes cached to avoid redundant API calls:
- Same resource → same incident = cache hit
- Resource moves = cache miss (rerequests)

### 3. Fallback System
If OSRM unavailable:
- Falls back to Haversine distance estimate
- Assumes 40 km/h average urban speed
- Shows dashed line instead of solid route

### 4. Timeout Handling
OSRM requests timeout after 10 seconds to prevent hanging.

---

## 🐛 Troubleshooting

### Issue: Routes not appearing on map
**Solution:**
1. Check backend logs for OSRM errors
2. Verify `aiohttp` is installed: `pip list | grep aiohttp`
3. Test OSRM directly: `curl "https://router.project-osrm.org/route/v1/driving/80.27,13.08;80.25,13.05"`

### Issue: "Calculating route..." stuck
**Solution:**
1. Check browser console for errors
2. Verify WebSocket connection is active
3. Check network tab for `/routes/all` request
4. Ensure backend is running on port 8000

### Issue: Routes show straight lines
**Solution:**
- This is normal fallback behavior when OSRM routing fails
- Resource and incident are properly connected
- Gray dashed line = fallback mode
- Green/yellow/red solid line = real route

### Issue: Wrong ETA displayed
**Solution:**
- Check vehicle type matches resource type
- Verify vehicle speeds in `pathfinding.py`
- OSRM returns conservative estimates (may be slower than reality)

---

## 📈 Future Enhancements (Not Yet Implemented)

Potential future additions:
- Real-time traffic integration
- Alternative route suggestions
- Route optimization for multiple incidents
- Historical route performance analysis
- Route deviation alerts
- Multi-stop routing (resource → incident1 → incident2)

---

## 🎓 How It Works

### Step-by-Step Flow:

1. **Incident Reported**
   - Backend assigns resource using allocation algorithm
   - Calculates route using OSRM
   - Includes route in WebSocket broadcast

2. **Frontend Receives Update**
   - MapView component gets new incident + route
   - Stores route in local state
   - Renders route polyline on map

3. **Route Visualization**
   - Extracts waypoints from route geometry
   - Draws Polyline with waypoints
   - Colors based on ETA
   - Shows start/end markers

4. **Popup Display**
   - User clicks incident marker
   - Popup shows route info if available
   - ETA, distance, speed displayed
   - "Via road network" indicator

5. **Auto-refresh**
   - Every 30 seconds, fetch updated routes
   - All active assignments refreshed
   - Map updates with new paths
   - Cache prevents duplicate calls

---

## 📝 Code Files Modified

### New Backend File:
- `backend/pathfinding.py` (230 lines) - Complete routing module

### Modified Backend Files:
- `backend/main.py` - Added 3 route endpoints, integrated pathfinding

### Modified Frontend Files:
- `frontend/src/MapView.jsx` - Route visualization, ETA display, animation

---

## 🎯 Demo Points for Judges

### Highlight These Features:

1. **"Our system uses real road networks, not straight lines"**
   - Show colored route on map
   - Explain OSRM integration

2. **"ETAs are vehicle-specific"**
   - Ambulances faster than fire trucks
   - Emergency vehicle speeds configured

3. **"Routes update in real-time"**
   - 30-second refresh cycle
   - No stale route data

4. **"Turn-by-turn navigation available"**
   - API returns full step-by-step directions
   - Can be used for driver guidance

5. **"Intelligent fallback system"**
   - If routing fails, system continues
   - Uses straight-line estimate
   - No crashes or errors

6. **"Color-coded urgency"**
   - Green = fast (< 5 min)
   - Yellow = moderate (5-15 min)
   - Red = slow (> 15 min)

---

## 🏆 Competitive Advantages

### Why This Matters for Hackathon:

✅ **Real-world Application** - Actual road networks, not toy examples  
✅ **Professional Integration** - Industry-standard OSRM API  
✅ **Visual Impact** - Colored routes more impressive than lines  
✅ **Technical Depth** - Async programming, caching, parallel requests  
✅ **Robustness** - Fallback system shows planning  
✅ **Performance** - Caching and parallelization demonstrate optimization  

---

## 📞 Support

If routes aren't working:
1. Check `aiohttp` installation
2. Verify OSRM API is accessible
3. Review backend logs for errors
4. Test with curl command
5. Check browser console

---

**Built for VIT Chennai Hackathon - Theme 10: Crisis & Disaster Management**

🗺️ **Real Pathfinding. Real Routes. Real Impact.**
