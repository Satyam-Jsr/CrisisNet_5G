# 🎯 Quick Judge Demo Guide

## 🚀 One-Page Reference for Live Demo

---

## STEP 1: Start the System
```bash
# Terminal 1 - Backend
cd backend
uvicorn main:app --reload

# Terminal 2 - Frontend
cd frontend
npm run dev
```

**Access:** http://localhost:5173

---

## STEP 2: Open Judge Control Panel
- Click **"👨‍⚖️ JUDGE CONTROL"** button (top-right corner)
- Panel slides out from the right

---

## 🎭 QUICK SCENARIOS (One-Click)

### 🏢 Building Collapse
- **What:** 5 incidents (2 critical medical, 1 fire, 2 other)
- **Effect:** Mass casualty event detected, 0.5km blocked zone
- **Watch:** Red zone appears, resources rush to scene

### 🚂 Train Derailment
- **What:** 6 incidents (3 critical, major fire)
- **Effect:** SEVERE mass casualty event
- **Watch:** Multiple resources allocated, surge mode activates

### 💥 Industrial Explosion
- **What:** 5 incidents (critical fire + multiple medical)
- **Effect:** CATASTROPHIC event
- **Watch:** All available resources deployed

### 🌊 Flash Flood
- **What:** 1km blocked area
- **Effect:** Routes recalculate around flood zone
- **Watch:** Alternative routing in action

### ☢️ Gas Leak
- **What:** 0.3km evacuation zone
- **Effect:** Area blocked for 120 minutes
- **Watch:** Blocked area on map

---

## 💉 CUSTOM INCIDENT INJECTION

**Quick Steps:**
1. Select Type: Medical / Fire / Security
2. Select Severity: Low / Medium / High / Critical
3. Set Location: Use Chennai coordinates (13.08, 80.27)
4. Add Description
5. Click **"💉 Inject Incident"**

**Example Coordinates (Chennai):**
- VIT Campus: 13.0827, 80.2707
- Marina Beach: 13.0500, 80.2800
- T. Nagar: 13.0417, 80.2333

---

## 🚧 BLOCK ROUTES/AREAS

**Area Block (Recommended):**
1. Type: Area
2. Center Lat: 13.0827
3. Center Lon: 80.2707
4. Radius: 0.5 km
5. Duration: 60 min
6. Reason: "Building collapse - unsafe area"
7. Click **"🚧 Block Area"**

**Effect:** Red dashed circle on map, routes avoid area

---

## 📊 VIEW STATISTICS

### Quick Actions:
- **📊 View Blocks** → Opens JSON with all active blocks
- **🚨 View Mass Casualties** → Shows event details
- **📋 View Duplicate Stats** → Lists merged duplicates

---

## 🔥 DEMO SEQUENCE (Recommended Flow)

### Phase 1: Normal Operations (1-2 min)
- Show Reporter interface
- Report 1-2 normal incidents
- Show resource allocation
- Point out real-time updates

### Phase 2: Crisis Escalation (2-3 min)
- Click **"🏢 Building Collapse"**
- Wait for alert popup
- Show red zone on map
- Point out mass casualty detection
- Show resource deficit calculation

### Phase 3: Duplicate Detection (1 min)
- Manually report incident near existing one
- Show duplicate merge notification
- Open Duplicate Stats
- Explain similarity scoring

### Phase 4: Route Blocking (1 min)
- Click **"🌊 Flash Flood"**
- Show blocked area on map
- Report incident outside flood zone
- Show alternative routing

### Phase 5: Stress Test (2 min)
- Click **"💥 Industrial Explosion"**
- Click **"☢️ Gas Leak"**
- Show multiple disaster zones
- Point out intelligent prioritization
- Show surge mode activation
- Demonstrate network metrics

### Phase 6: Intelligence Showcase (1 min)
- Click **"🧠 View Allocation Reasoning"** on an incident
- Show factor breakdown
- Explain network-aware allocation
- Point out cooldown timers

**Total Time:** ~8-10 minutes

---

## ⚡ QUICK FIXES

### If Nothing Appears on Map:
- Refresh page (F5)
- Check backend is running (port 8000)
- Check console for errors

### If WebSocket Disconnected:
- Wait 3 seconds (auto-reconnect)
- Or restart backend

### If Judge Panel Not Visible:
- Scroll to top
- Look for orange button top-right
- Click to toggle

---

## 🎤 TALKING POINTS

### For Judges:
1. **"We handle duplicate reports automatically"** → Show 70-point similarity algorithm
2. **"Mass casualty events are detected in real-time"** → Show clustering logic
3. **"Routes adapt to blocked areas"** → Show OSRM pathfinding
4. **"Network conditions affect allocation"** → Show degraded mode
5. **"Intelligence engine prioritizes critical incidents"** → Show reallocation
6. **"5G enables sub-second response"** → Show WebSocket real-time updates

### Key Metrics to Highlight:
- ✅ Sub-second incident reporting
- ✅ Real-time route calculation
- ✅ 70+ similarity threshold for duplicates
- ✅ 3+ incidents = mass casualty
- ✅ 9 resources managed simultaneously
- ✅ Queue depth visualization
- ✅ Network mode adaptive allocation

---

## 🏆 JUDGE TESTING CHECKLIST

During demo, judges may test:

### ✅ Duplicate Detection
- [ ] Report similar incidents
- [ ] Check merge notification
- [ ] View statistics

### ✅ Delayed Reports
- [ ] Report old incident
- [ ] Check delay flag
- [ ] View delayed stats

### ✅ Mass Casualty
- [ ] Trigger scenario
- [ ] Check zone visualization
- [ ] Verify resource estimation

### ✅ Route Blocking
- [ ] Block area
- [ ] Check route recalculation
- [ ] Verify alternative paths

### ✅ Expanding Disaster
- [ ] Trigger mass casualty
- [ ] Add nearby incident
- [ ] Check zone expansion

### ✅ Network Outage
- [ ] Switch to offline mode
- [ ] Check queue building
- [ ] Restore network
- [ ] Verify sync

### ✅ Stress Testing
- [ ] Multiple scenarios at once
- [ ] Check prioritization
- [ ] Verify surge mode

---

## 🔢 KEY NUMBERS

- **Response Time:** <1 second (5G)
- **Duplicate Threshold:** 70/100 similarity
- **Mass Casualty:** 3+ incidents within 500m
- **Time Window:** 15 minutes for clustering
- **Resources:** 4 ambulances, 3 fire trucks, 2 police
- **Network Modes:** 3 (good/degraded/offline)
- **Intelligence Factors:** 7 (distance, severity, type, network, queue, cooldown, surge)

---

## 🎨 COLOR CODES

### Map Markers:
- 🔴 **Critical Incidents:** Red
- 🟠 **High Severity:** Orange
- 🟡 **Medium Severity:** Yellow
- 🟢 **Low Severity:** Green

### Mass Casualty Zones:
- 🔴 **Catastrophic:** Dark red (#8b0000)
- 🟠 **Severe:** Crimson (#dc143c)
- 🟡 **Major:** Orange red (#ff4500)
- 🟢 **Moderate:** Orange (#ffa500)

### Blocked Areas:
- 🔴 **All Blocks:** Red (#ff6b6b)

### Route Lines:
- 🟢 **Fast (<5 min):** Green
- 🟡 **Medium (5-15 min):** Yellow
- 🔴 **Slow (>15 min):** Red

---

## 🆘 EMERGENCY COMMANDS

### Restart Backend:
```bash
cd backend
uvicorn main:app --reload
```

### Clear All Data:
- Restart backend (auto-clears memory)

### Check Backend Status:
- Open http://localhost:8000/docs
- Should show FastAPI docs

---

## ✨ IMPRESSIVE FEATURES TO HIGHLIGHT

1. **Real-time WebSocket Updates** → Show incident appearing instantly
2. **Animated Map Markers** → Pulsing circles, emoji icons
3. **Route Visualization** → Real roads, not straight lines
4. **Intelligence Status Panel** → Live metrics display
5. **Network Metrics Sparkline** → Real-time graph
6. **Surge Mode Banner** → Animated red alert
7. **Allocation Reasoning** → Explainable AI
8. **Mass Casualty Zones** → Color-coded danger areas
9. **Auto Reallocation** → Critical incidents get priority
10. **Timeline View** → Chronological incident history

---

## 📱 MOBILE REPORTER (Optional Demo)

1. Open http://localhost:5173/reporter
2. Fill incident form
3. Submit
4. Watch appear on main dashboard

---

## 🎤 OPENING LINE

> "This is CrisisNet 5G, an intelligent disaster response platform. We're using 5G's low latency for sub-second incident reporting, AI-powered resource allocation, and real-time route optimization. Let me show you how it handles a building collapse scenario..."

## 👨‍⚖️ CLOSING LINE

> "As you can see, our system handles duplicate reports, detects mass casualty events automatically, adapts to blocked routes, and intelligently prioritizes critical incidents. It's built specifically for Chennai's urban disaster scenarios and leverages 5G's capabilities for real-time crisis management."

---

**GOOD LUCK! 🚀🏆**
