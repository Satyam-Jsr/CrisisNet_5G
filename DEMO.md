# CrisisNet 5G - Demo Script & Testing Guide

## 🎬 Complete Demonstration Flow

This guide provides step-by-step instructions for demonstrating all core features during the hackathon evaluation.

---

## 📋 Pre-Demo Checklist

- [ ] Backend server running on port 8000
- [ ] Frontend dev server running on port 5173
- [ ] Dashboard open on PC browser
- [ ] Reporter interface open on mobile browser
- [ ] Network connectivity between devices
- [ ] GPS enabled on mobile device

---

## 🚀 Setup Instructions

### Step 1: Start Backend Server

```bash
# Open Terminal 1
cd backend
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

**Expected Output:**
```
INFO:     Uvicorn running on http://0.0.0.0:8000 (Press CTRL+C to quit)
INFO:     Started reloader process
INFO:     Started server process
INFO:     Waiting for application startup.
INFO:     Application startup complete.
```

**Verify:** Open `http://localhost:8000` - Should show:
```json
{
  "status": "online",
  "system": "CrisisNet 5G",
  "network_mode": "good"
}
```

**API Documentation:** `http://localhost:8000/docs` (Swagger UI)

---

### Step 2: Start Frontend Server

```bash
# Open Terminal 2
cd frontend
npm install
npm run dev
```

**Expected Output:**
```
VITE v5.0.11  ready in 500 ms

➜  Local:   http://localhost:5173/
➜  Network: http://192.168.1.X:5173/
```

---

### Step 3: Open Dashboard (PC)

1. Open browser on PC
2. Navigate to `http://localhost:5173`
3. You should see:
   - Map centered on Chennai
   - 5 resource markers (blue)
   - Empty incident list
   - Network controls showing "GOOD"
   - Connection status: "Connected"

---

### Step 4: Open Reporter (Mobile)

**Option A - Same Network:**
1. On mobile, open browser
2. Navigate to `http://192.168.1.X:5173/reporter` (use Network IP from Step 2)

**Option B - Localhost (Testing):**
1. Open mobile browser
2. Navigate to `http://localhost:5173/reporter`

---

## 🎯 Demo Scenario 1: Basic Incident Reporting

### Objective: Show real-time reporting and resource allocation

**Steps:**

1. **On Mobile (Reporter):**
   - Select incident type: "Fire"
   - Set severity: 4/5
   - Tap "Get Current Location"
   - Wait for GPS to acquire location
   - Tap "Report Incident"

2. **Expected Results:**
   - Mobile shows: "Incident reported! ID: XXXX"
   - Dashboard map immediately shows new red marker
   - Nearest blue resource marker moves to incident location
   - Incident appears in right panel with:
     - Type: Fire
     - Severity: 4
     - Status: Assigned
     - Assigned resource ID

**Time:** ~30 seconds

**Key Points to Highlight:**
- ✅ Real-time communication (WebSocket)
- ✅ Intelligent nearest-resource allocation
- ✅ Visual confirmation on map
- ✅ GPS integration

---

## 📡 Demo Scenario 2: Network Degradation

### Objective: Demonstrate 5G network resilience

**Steps:**

1. **On Dashboard:**
   - Click "DEGRADED" button in Network Controls
   - System changes to degraded mode

2. **On Mobile:**
   - Submit another incident (e.g., "Accident", severity 3)
   - Notice: Form submits immediately

3. **On Dashboard:**
   - Observe: Incident appears after **~2 second delay**
   - This simulates poor network conditions

4. **Explain:**
   - In degraded mode, system artificially delays WebSocket broadcasts
   - Simulates 5G signal degradation
   - System still functions, just slower

**Time:** ~45 seconds

**Key Points:**
- ✅ Graceful degradation
- ✅ System remains operational
- ✅ Network awareness

---

## 📴 Demo Scenario 3: Offline Buffer & Sync

### Objective: Show resilience when network is unavailable

**Steps:**

1. **On Dashboard:**
   - Click "OFFLINE" button
   - Network mode changes to "OFFLINE"

2. **On Mobile:**
   - Submit incident (e.g., "Flood", severity 5)
   - Expected: "Network error - report queued for retry"
   - Notice: Banner shows "1 report(s) queued for retry"

3. **On Dashboard:**
   - Incident does NOT appear on map
   - This is correct behavior (offline mode)

4. **Wait ~5 seconds** (or less)

5. **On Dashboard:**
   - Click "GOOD" button to restore network

6. **Expected Results:**
   - Dashboard shows "Syncing queued items"
   - Queued incident appears on map
   - Resource gets assigned
   - Mobile banner clears

**Time:** ~60 seconds

**Key Points:**
- ✅ Offline buffering (localStorage)
- ✅ Automatic retry every 5 seconds
- ✅ Data persistence
- ✅ Network restoration handling

---

## 🔥 Demo Scenario 4: Multiple Simultaneous Incidents

### Objective: Show system handling multiple emergencies

**Steps:**

1. **On Dashboard:**
   - Set network to "GOOD"

2. **Submit 3 Incidents Rapidly:**
   - Incident 1: Fire, severity 5
   - Incident 2: Medical, severity 4
   - Incident 3: Accident, severity 3

3. **Observe:**
   - All 3 incidents appear on map in real-time
   - Each gets assigned nearest available resource
   - Resources change from available (blue) to deployed
   - Incident list shows all assignments

4. **Point Out:**
   - No resources left: 5 resources, can handle 5 simultaneous incidents
   - After 5th incident, new reports would show "Status: Pending"

**Time:** ~90 seconds

**Key Points:**
- ✅ Concurrent handling
- ✅ Resource availability tracking
- ✅ Fair allocation algorithm
- ✅ Capacity management

---

## 📊 Demo Scenario 5: Map Interaction

### Objective: Show spatial awareness and information density

**Steps:**

1. **On Dashboard:**
   - Click on any red incident marker
   - Popup shows:
     - Incident type
     - Severity
     - Status
     - Assigned resource
     - Timestamp

2. **Click on blue resource marker:**
   - Popup shows:
     - Resource type
     - Resource ID
     - Availability status

3. **Pan and zoom map:**
   - Show Chennai area
   - Highlight clustered incidents
   - Demonstrate spatial relationship between incidents and resources

**Time:** ~30 seconds

**Key Points:**
- ✅ Situational awareness
- ✅ Information-rich interface
- ✅ Geographic context

---

## 🧪 Testing Network Modes

### GOOD Mode Test

```
✅ Actions:
- Submit incident
- Appears instantly on dashboard
- Resource assigned immediately

✅ Behavior:
- No delays
- Immediate WebSocket broadcast
- Normal operation
```

### DEGRADED Mode Test

```
⏱️ Actions:
- Submit incident
- Wait ~2 seconds
- Then appears on dashboard

⏱️ Behavior:
- Artificial 2-second delay
- Simulates poor 5G signal
- System remains functional
```

### OFFLINE Mode Test

```
📴 Actions:
- Submit incident
- Does NOT appear on dashboard
- Stored in localStorage
- Auto-retries every 5 seconds
- Restore network → syncs immediately

📴 Behavior:
- Queue messages
- Persist in browser storage
- Automatic recovery
```

---

## 🐛 Troubleshooting

### Issue: WebSocket not connecting

**Symptoms:** Dashboard shows "Disconnected"

**Solutions:**
1. Check backend is running on port 8000
2. Verify CORS settings in `main.py`
3. Check browser console for errors
4. Try refreshing dashboard
5. Backend logs should show WebSocket connection

---

### Issue: Mobile can't reach backend

**Symptoms:** Mobile submit fails immediately

**Solutions:**
1. Ensure mobile and PC on same network
2. Use network IP, not localhost
3. Check firewall settings
4. Verify backend running with `--host 0.0.0.0`

---

### Issue: GPS not working

**Symptoms:** "Failed to get location"

**Solutions:**
1. Enable location services on mobile
2. Grant browser location permission
3. Must use HTTPS or localhost (browser security)
4. Use manual coordinate input as backup

---

### Issue: Map not loading

**Symptoms:** Blank map area

**Solutions:**
1. Check internet connection (needs OpenStreetMap tiles)
2. Verify Leaflet CSS loaded
3. Check browser console for errors
4. Ensure resources array has data

---

## 📈 Evaluation Points Checklist

Use this during judging to ensure all requirements are shown:

### ✅ Core Objectives

- [x] **Situational Awareness**
  - Real-time map updates
  - Visual incident markers
  - Resource locations
  - Status information

- [x] **Intelligent Resource Allocation**
  - Nearest-resource algorithm
  - Haversine distance calculation
  - Automatic assignment
  - Capacity tracking

- [x] **Resilience Under Degraded Conditions**
  - Three network modes
  - Offline buffering
  - Automatic retry
  - Data persistence

---

### ✅ Technical Excellence

- [x] **Real-time Communication**
  - WebSocket bidirectional updates
  - Multiple client support
  - Auto-reconnect

- [x] **5G Relevance**
  - Network simulation
  - Low-latency design
  - Degradation handling

- [x] **Hardware Bonus**
  - Mobile GPS usage
  - Multi-device coordination

---

### ✅ Code Quality

- [x] Clean, modular code
- [x] Comments and docstrings
- [x] Error handling
- [x] Type hints (Python)
- [x] RESTful API design

---

## 🎤 Presentation Tips

### Opening (30 seconds)
> "CrisisNet 5G is a real-time disaster response platform that coordinates emergency resources during crises. It demonstrates intelligent allocation, network resilience, and multi-device coordination using 5G-aware design principles."

### Live Demo (3-4 minutes)
1. Show normal operation (30s)
2. Demonstrate degraded network (45s)
3. Show offline buffering (60s)
4. Submit multiple incidents (60s)

### Technical Explanation (1-2 minutes)
- WebSocket architecture
- Haversine allocation algorithm
- Network simulation modes
- Offline-first design

### Future Vision (30 seconds)
- Route optimization
- Multi-agency coordination
- LLM decision explanation
- Video streaming

---

## 📞 Common Judge Questions & Answers

**Q: Why WebSocket instead of polling?**
> "WebSocket provides true real-time bidirectional communication with minimal latency, essential for crisis response where seconds matter. It's also more efficient than polling, reducing server load."

**Q: How does resource allocation work?**
> "We use the Haversine formula to calculate great-circle distance between incident and available resources, then assign the nearest one. This is O(n) complexity and can be upgraded to spatial indexing for larger deployments."

**Q: What happens when all resources are deployed?**
> "New incidents are marked as 'pending' and shown on the map. In a production system, we'd implement priority queues based on severity and wait times."

**Q: How does this relate to 5G?**
> "5G enables ultra-low latency (< 10ms) and high reliability. Our WebSocket architecture leverages these capabilities. The network simulation demonstrates how the system adapts to variable 5G coverage in disaster zones."

**Q: Can this scale?**
> "Current MVP uses in-memory storage. For production, we'd add PostgreSQL/PostGIS for persistence, Redis for pub/sub, and horizontal scaling with load balancers. Architecture is designed to support thousands of concurrent users."

---

## 🎯 Success Criteria

Your demo is successful if judges see:

1. ✅ Incident appears on map within 1 second of submission
2. ✅ Correct resource is automatically assigned
3. ✅ Network modes visibly affect behavior
4. ✅ Offline reports successfully sync when restored
5. ✅ Multiple incidents handled concurrently
6. ✅ System runs without crashes or errors

---

## 🔄 Reset for Re-Demo

If you need to reset the system:

```bash
# Both servers support hot reload, just refresh browsers

# Clear offline queue on mobile:
# Open browser console → Application → Local Storage → Clear

# Or restart servers:
Ctrl+C in both terminals
Re-run uvicorn and npm run dev
```

---

## 📝 Judge Feedback Notes

Keep track of:
- Technical questions asked
- Feature requests mentioned
- Performance observations
- Suggestions for improvement

---

<div align="center">

**Good luck with your demonstration!**

🚨 Show how technology saves lives during crises 🚨

*Remember: Stay calm, explain clearly, and let the system speak for itself.*

</div>
