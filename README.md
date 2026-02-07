# CrisisNet 5G - Real-Time Disaster Response Orchestrator

<div align="center">

🚨 **Intelligent Crisis Response & Coordination Platform**

*Built for VIT Chennai 5G Technologies Hackathon 2026 - Theme 10*

[![Python](https://img.shields.io/badge/Python-3.9+-blue.svg)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.109-green.svg)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-18.2-61dafb.svg)](https://react.dev/)
[![WebSocket](https://img.shields.io/badge/WebSocket-Real--time-orange.svg)](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket)

</div>

---

## 🎯 Problem Statement

**Theme 10: Crisis & Disaster Management**

During crises — natural disasters, pandemics, industrial accidents, or infrastructure failures — coordination is the difference between effective response and chaos. This platform helps authorities, responders, and communities manage any crisis more effectively using:

- ✅ Real-time situational awareness
- ✅ Intelligent resource allocation
- ✅ Resilience under degraded network conditions
- ✅ Multi-device coordination (PC + Mobile)
- ✅ 5G-aware communication simulation

---

## 🚀 Key Features

### 1️⃣ **Real-Time Incident Reporting**
- Mobile-friendly web interface for field responders
- Auto-geolocation using GPS
- Offline buffering with automatic retry
- Incident types: Fire, Accident, Flood, Medical, etc.

### 2️⃣ **Intelligent Resource Allocation**
- Nearest-resource assignment using Haversine distance formula
- Automatic resource deployment
- Resource availability tracking
- ETA calculation

### 3️⃣ **Live Command Center Dashboard**
- Interactive map with Leaflet
- Real-time updates via WebSocket
- Visual incident and resource tracking
- Network status monitoring

### 4️⃣ **Network Degradation Simulation**
Three network modes to test 5G resilience:
- **GOOD** - Normal 5G operation, instant updates
- **DEGRADED** - 2-second artificial delay simulation
- **OFFLINE** - Queue reports, sync when restored

### 5️⃣ **Multi-Device Architecture**
- **PC**: Command center dashboard
- **Mobile**: Field reporter interface
- **WebSocket**: Real-time synchronization

---

## 🏗️ Architecture

```
┌─────────────────┐
│ Mobile Reporter │ (Web Browser - Field Unit)
│   /reporter     │
└────────┬────────┘
         │ HTTP POST
         ▼
┌─────────────────┐
│  FastAPI Backend│ (Python Server)
│   Port 8000     │
│  - Allocation   │
│  - Network Sim  │
└────────┬────────┘
         │ WebSocket
         ▼
┌─────────────────┐
│ React Dashboard │ (PC - Command Center)
│   Port 5173     │
│  - Map View     │
│  - Controls     │
└─────────────────┘
```

---

## 📁 Project Structure

```
crisisnet/
│
├── backend/
│   ├── main.py              # FastAPI app, endpoints, WebSocket
│   ├── models.py            # Data models (Incident, Resource)
│   ├── allocation.py        # Resource allocation logic
│   ├── network_sim.py       # Network degradation simulator
│   └── requirements.txt     # Python dependencies
│
├── frontend/
│   ├── package.json         # Node dependencies
│   ├── vite.config.js       # Vite configuration
│   ├── index.html           # HTML entry point
│   └── src/
│       ├── main.jsx         # React entry point
│       ├── App.jsx          # Router setup
│       ├── Dashboard.jsx    # Command center main view
│       ├── MapView.jsx      # Leaflet map component
│       ├── Reporter.jsx     # Mobile reporter interface
│       ├── IncidentList.jsx # Incident display panel
│       └── NetworkControls.jsx # Network simulation controls
│
├── README.md                # This file
└── DEMO.md                  # Demo script and testing guide
```

---

## 🛠️ Tech Stack

| Component | Technology | Purpose |
|-----------|-----------|---------|
| **Backend** | FastAPI (Python) | REST API + WebSocket server |
| **Frontend** | React + Vite | Modern SPA framework |
| **Map** | Leaflet.js | Interactive map visualization |
| **Real-time** | WebSocket | Live bidirectional updates |
| **Allocation** | Haversine Formula | Geographic distance calculation |
| **Network Sim** | asyncio delays | 5G degradation modeling |

---

## 🚦 Getting Started

### Prerequisites
- Python 3.9+
- Node.js 18+
- Modern web browser
- Mobile device (optional, for field testing)

### Installation

#### 1️⃣ Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install Python dependencies
pip install -r requirements.txt

# Start FastAPI server
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

Server will start at: `http://localhost:8000`

#### 2️⃣ Frontend Setup

```bash
# Open new terminal, navigate to frontend
cd frontend

# Install Node dependencies
npm install

# Start Vite dev server
npm run dev
```

Frontend will start at: `http://localhost:5173`

---

## 📱 Usage

### Command Center (PC)
1. Open `http://localhost:5173` in your browser
2. View the live map showing incidents and resources
3. Use Network Controls to simulate different network conditions
4. Monitor incident assignments in real-time

### Field Reporter (Mobile)
1. Open `http://localhost:5173/reporter` on mobile browser
2. Select incident type and severity
3. Tap "Get Current Location" to use GPS
4. Submit incident report
5. If offline, report is queued and auto-retried

---

## 🎮 Demo Flow

See [DEMO.md](DEMO.md) for complete demonstration script including:
- Live incident reporting
- Network degradation testing
- Offline buffering verification
- Multi-device coordination

---

## 🔬 5G Relevance

### How This Project Leverages 5G Concepts:

| Feature | 5G Connection |
|---------|---------------|
| **Low Latency** | WebSocket real-time updates simulate 5G's <10ms latency |
| **Network Slicing** | Degradation modes simulate priority channel allocation |
| **Massive IoT** | Multiple field units reporting simultaneously |
| **Reliability** | Offline buffering demonstrates URLLC (Ultra-Reliable Low Latency) |
| **Edge Computing** | Resource allocation happens at "edge" (backend server) |

---

## 🔮 Future Enhancements

Current implementation is MVP. TODOs in code mark expansion points:

- [ ] **Route Optimization** - Dijkstra algorithm with road networks
- [ ] **Priority Queues** - Severity-based resource allocation
- [ ] **Duplicate Detection** - Identify redundant reports
- [ ] **Multi-Agency Coordination** - Police, fire, medical workflows
- [ ] **LLM Integration** - Explain allocation decisions
- [ ] **Analytics Dashboard** - Response time metrics
- [ ] **Blocked Roads** - Dynamic route recalculation
- [ ] **Video Streaming** - Live incident feeds (5G bandwidth)
- [ ] **Drone Integration** - Aerial resource deployment

---

## 🏆 Hackathon Evaluation Coverage

| Requirement | Implementation |
|-------------|----------------|
| **Situational Awareness** | ✅ Live map with incidents and resources |
| **Intelligent Allocation** | ✅ Haversine-based nearest resource |
| **Degraded Conditions** | ✅ Three network modes with buffering |
| **Real-time Updates** | ✅ WebSocket broadcast |
| **Hardware Usage** | ✅ Mobile GPS input |
| **5G Relevance** | ✅ Network simulation, low-latency design |

---

## 🤝 Contributing

This is a hackathon prototype. For improvements:
1. Fork the repository
2. Create feature branch
3. Make changes
4. Test thoroughly
5. Submit pull request

---

## 📄 License

MIT License - Free to use, modify, and distribute

---

## 👥 Team

Built for **VIT Chennai 5G Technologies Hackathon**  
February 7-8, 2026

---

## 📞 Support

For issues or questions:
- Check [DEMO.md](DEMO.md) for troubleshooting
- Review code comments for implementation details
- Test with network simulation modes

---

## ⚡ Quick Start Commands

```bash
# Terminal 1 - Backend
cd backend
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000

# Terminal 2 - Frontend
cd frontend
npm install
npm run dev

# Access Points
# Dashboard: http://localhost:5173
# Reporter:  http://localhost:5173/reporter
# API Docs:  http://localhost:8000/docs
```

---

<div align="center">

**CrisisNet 5G MVP scaffold ready.**

🚨 Built for rapid crisis response coordination 🚨

</div>
