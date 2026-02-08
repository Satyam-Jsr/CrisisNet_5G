# 🚀 CrisisNet 5G - Quick Start Guide

## Prerequisites
- Python 3.8+
- Node.js 16+
- Terminal access

## Installation

### Backend Setup
```powershell
cd "C:\Users\hp\OneDrive\Documents\CrisisNet 5G\backend"
pip install fastapi uvicorn pydantic
```

### Frontend Setup
```powershell
cd "C:\Users\hp\OneDrive\Documents\CrisisNet 5G\frontend"
npm install
```

## Running the System

### Terminal 1: Start Backend
```powershell
cd "C:\Users\hp\OneDrive\Documents\CrisisNet 5G\backend"
python -m uvicorn main:app --reload
```
Backend runs at: **http://localhost:8000**

### Terminal 2: Start Frontend
```powershell
cd "C:\Users\hp\OneDrive\Documents\CrisisNet 5G\frontend"
npm run dev
```
Frontend runs at: **http://localhost:5173**

### Terminal 3: Open Mobile Reporter
Navigate to: **http://localhost:5173/reporter.html**

## System Verification

Once both servers are running:

1. **Dashboard:** http://localhost:5173
   - Should show live map with Chennai
   - Network Health Metrics panel visible
   - Intelligence Status panel showing zeros
   - WebSocket connected (green badge)

2. **API Health:** http://localhost:8000
   - Should return: `{"status": "online", ...}`

3. **Mobile Reporter:** http://localhost:5173/reporter.html
   - Form with incident reporting fields
   - GPS capture button

## Testing Intelligence Features

### 1. Basic Incident Allocation
- Open Mobile Reporter
- Select type: "Medical"
- Set severity: 3
- Click "Get GPS" (or enter coordinates)
- Submit
- **Result:** Dashboard shows new incident, ambulance assigned, allocation reason available

### 2. Critical Incident Override
```
Step 1: Report severity 2 fire incident
Step 2: Report severity 5 fire incident (different location)
Result: Fire truck reallocates from severity 2 to severity 5
```

### 3. Network Degradation
```
Dashboard → Network Controls → Switch to "Degraded"
Result: Network Health Metrics turn yellow/orange, latency increases
Report incident → allocation reasoning shows network penalty
```

### 4. Offline Mode & Queue
```
Switch to "Offline" mode
Report 3 incidents using Mobile Reporter
Result: Queue depth counter shows "3", incidents queued
Switch to "Good" mode
Result: Bulk sync, all 3 incidents process
```

### 5. Surge Mode Activation
```
Rapidly report 6 incidents (any type/severity)
Result: Red "SURGE MODE ACTIVE" banner appears
Intelligence panel shows surge metrics
```

### 6. Allocation Reasoning
```
Find any assigned incident in "Active Incidents" panel
Click "🧠 View Allocation Reasoning" button
Result: Modal shows full reasoning with all factors
```

### 7. Escalation (Long Test)
```
Report severity 3 incident
Wait 5 minutes (or modify timeout in code for demo)
Result: System auto-escalates to severity 4
Notification appears: "Incident escalated"
```

## Demo Coordinates (Chennai Area)

Use these for realistic incident placement:

### Medical Emergencies
- **Location 1:** 13.0827, 80.2707 (Central)
- **Location 2:** 13.0500, 80.2500 (South)

### Fire Incidents
- **Location 3:** 13.1200, 80.2800 (North)
- **Location 4:** 13.1205, 80.2805 (Near Location 3 - triggers clustering)

### Accidents
- **Location 5:** 13.0700, 80.2900 (East)

## Troubleshooting

### Backend won't start
```powershell
# Check Python version
python --version

# Reinstall dependencies
pip install --upgrade fastapi uvicorn pydantic
```

### Frontend won't start
```powershell
# Clear npm cache
npm cache clean --force

# Reinstall
rm -r node_modules
rm package-lock.json
npm install
```

### WebSocket not connecting
- Ensure backend is running on port 8000
- Check browser console for errors
- Refresh browser page

### Map not showing
- Check MapView.jsx has no errors
- Verify Leaflet.js is installed: `npm list leaflet`

## API Endpoints

### Incidents
- `POST /report` - Report new incident
- `GET /incidents` - Get all incidents
- `POST /incident/{id}/resolve` - Resolve incident
- `GET /incident/{id}/allocation_reason` - Get allocation reasoning

### Resources
- `GET /resources` - Get all resources

### Network
- `POST /network/mode` - Change network mode (good/degraded/offline)

### Intelligence
- `GET /intelligence/status` - Get system intelligence metrics

### WebSocket
- `ws://localhost:8000/ws` - Real-time updates

## Default Resources (9 Units)

### Ambulances (4)
- amb-001: (13.0827, 80.2707)
- amb-002: (13.0500, 80.2500)
- amb-003: (13.1000, 80.3000)
- amb-004: (13.0800, 80.2400)

### Fire Trucks (3)
- fire-001: (13.0900, 80.2800)
- fire-002: (13.0600, 80.2600)
- fire-003: (13.1100, 80.2900)

### Police (2)
- police-001: (13.0750, 80.2750)
- police-002: (13.0950, 80.2650)

## Performance Metrics

Expected system performance:
- **Latency (Good Mode):** 5-15ms
- **Throughput (Good Mode):** 95-100%
- **Allocation Time:** < 100ms
- **WebSocket Updates:** Instant
- **Intelligence Status Refresh:** Every 5 seconds

## Feature Showcase Order (for Demo)

1. **Show Dashboard** (30 seconds)
   - Point out all panels
   - Network Health Metrics
   - Intelligence Status
   - Live map

2. **Normal Allocation** (1 minute)
   - Report medical incident
   - Show assignment
   - Click allocation reasoning
   - Explain scoring

3. **Critical Override** (2 minutes)
   - Report low-severity incident
   - Report critical incident
   - Watch reallocation
   - Show notification

4. **Network Modes** (2 minutes)
   - Switch to degraded
   - Show metrics change
   - Switch to offline
   - Report incidents (queue)
   - Switch to good
   - Show bulk sync

5. **Surge Mode** (1 minute)
   - Rapidly report 6 incidents
   - Show surge banner
   - Point out metrics

6. **Intelligence Features** (1 minute)
   - Show intelligence panel
   - Explain clusters
   - Show cooldowns
   - Mention escalation

**Total Demo Time:** ~7 minutes

## Support & Resources

- **Code Documentation:** See INTELLIGENCE_FEATURES.md
- **Feature List:** See main README.md
- **Architecture:** FastAPI + React + WebSocket
- **Built for:** VIT Chennai Hackathon (Theme 10)

---

**System Status:** ✅ Fully Operational
**Intelligence:** ✅ All 13 Features Active
**Demo Ready:** ✅ Yes

🏆 **Ready to Win!**
