import React, { useState, useEffect } from 'react';
import MapView from './MapView';
import IncidentList from './IncidentList';
import NetworkControls from './NetworkControls';
import StatisticsPanel from './StatisticsPanel';
import ResourcePanel from './ResourcePanel';
import NotificationCenter from './NotificationCenter';
import TimelineView from './TimelineView';
import NetworkMetricsPanel from './NetworkMetricsPanel';
import { SurgeModeAlert, IntelligenceStatusPanel } from './IntelligenceComponents';
import JudgePanel from './JudgePanel';

const BACKEND_URL = 'http://localhost:8000';
const WS_URL = 'ws://localhost:8000/ws';

/**
 * Dashboard Component - Command Center Interface
 * Displays live map, incident list, and network controls
 */
function Dashboard() {
  const [incidents, setIncidents] = useState([]);
  const [resources, setResources] = useState([]);
  const [networkMode, setNetworkMode] = useState('good');
  const [wsConnected, setWsConnected] = useState(false);
  const [ws, setWs] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [intelligenceData, setIntelligenceData] = useState(null);
  const [queueDepth, setQueueDepth] = useState(0);

  // Update clock every second
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Fetch intelligence status periodically
  useEffect(() => {
    const fetchIntelligence = async () => {
      try {
        const response = await fetch(`${BACKEND_URL}/intelligence/status`);
        if (response.ok) {
          const data = await response.json();
          setIntelligenceData(data);
          setQueueDepth(data.queue_depth || 0);
        }
      } catch (error) {
        console.error('Failed to fetch intelligence status:', error);
      }
    };

    fetchIntelligence();
    const interval = setInterval(fetchIntelligence, 5000); // Update every 5 seconds
    return () => clearInterval(interval);
  }, []);

  // WebSocket connection
  useEffect(() => {
    connectWebSocket();
    
    return () => {
      if (ws) {
        ws.close();
      }
    };
  }, []);

  const connectWebSocket = () => {
    const websocket = new WebSocket(WS_URL);

    websocket.onopen = () => {
      console.log('WebSocket connected');
      setWsConnected(true);
    };

    websocket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      
      switch (data.type) {
        case 'initial_state':
          setIncidents(data.incidents);
          setResources(data.resources);
          setNetworkMode(data.network_mode);
          break;
          
        case 'new_incident':
          // Check if incident already exists to prevent duplicates
          setIncidents(prev => {
            const exists = prev.some(i => i.id === data.incident.id);
            if (exists) {
              return prev; // Already have this incident
            }
            return [...prev, data.incident];
          });
          // Update resource availability
          if (data.assignment) {
            setResources(prev => prev.map(r => 
              r.id === data.assignment.assigned_resource_id 
                ? { ...r, available: false }
                : r
            ));
          }
          break;
          
        case 'network_status':
          setNetworkMode(data.mode);
          break;
          
        case 'sync_queued':
          // Handle queued items when network restored
          console.log('Syncing queued items:', data.items);
          break;
          
        case 'incident_escalated':
          // Update escalated incident
          setIncidents(prev => prev.map(inc => 
            inc.id === data.incident.id ? data.incident : inc
          ));
          break;
          
        case 'resource_reallocated':
          // Handle resource reallocation
          setIncidents(prev => prev.map(inc => {
            if (inc.id === data.from_incident) {
              return { ...inc, assigned_resource_id: null, status: 'pending' };
            }
            if (inc.id === data.to_incident) {
              return { ...inc, assigned_resource_id: data.resource, status: 'assigned' };
            }
            return inc;
          }));
          break;
          
        case 'incident_resolved':
          // Update resolved incident
          setIncidents(prev => prev.map(inc => 
            inc.id === data.incident.id ? data.incident : inc
          ));
          if (data.freed_resource) {
            setResources(prev => prev.map(r => 
              r.id === data.freed_resource ? { ...r, available: true } : r
            ));
          }
          break;
          
        case 'duplicate_report_merged':
          // Handle duplicate report merged
          console.log('Duplicate report merged:', data);
          break;
          
        case 'delayed_report_detected':
          // Handle delayed report
          console.log('Delayed report detected:', data);
          break;
          
        case 'mass_casualty_detected':
          // Handle mass casualty event
          console.log('MASS CASUALTY EVENT:', data.event);
          alert(`⚠️ MASS CASUALTY EVENT DETECTED\n${data.message}`);
          break;
          
        case 'mass_casualty_expanded':
          // Handle mass casualty expansion
          console.log('Mass casualty event expanded:', data);
          break;
          
        case 'area_blocked':
          // Handle area blocked
          console.log('Area blocked:', data.block);
          alert(`🚧 AREA BLOCKED\n${data.message}`);
          break;
          
        case 'route_blocked':
          // Handle route blocked
          console.log('Route blocked:', data.block);
          break;
          
        case 'demo_scenario_triggered':
          // Handle demo scenario
          console.log('Demo scenario triggered:', data);
          alert(`🎭 ${data.message}`);
          break;
          
        default:
          console.log('Unknown message type:', data.type);
      }
    };

    websocket.onerror = (error) => {
      console.error('WebSocket error:', error);
      setWsConnected(false);
    };

    websocket.onclose = () => {
      console.log('WebSocket disconnected. Reconnecting...');
      setWsConnected(false);
      // Auto-reconnect after 3 seconds
      setTimeout(connectWebSocket, 3000);
    };

    setWs(websocket);
  };

  const handleNetworkModeChange = async (mode) => {
    try {
      const response = await fetch(`${BACKEND_URL}/network/mode`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode })
      });
      
      if (response.ok) {
        console.log('Network mode changed to:', mode);
      }
    } catch (error) {
      console.error('Failed to change network mode:', error);
    }
  };

  return (
    <div style={styles.container}>
      {/* Judge Control Panel */}
      <JudgePanel />
      
      {/* Notification Center */}
      <NotificationCenter incidents={incidents} />

      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <h1 style={styles.title}>🚨 CrisisNet 5G</h1>
          <span style={styles.subtitle}>Real-Time Disaster Response Platform</span>
        </div>
        <div style={styles.headerInfo}>
          <span style={{
            ...styles.badge,
            backgroundColor: wsConnected ? '#10b981' : '#ef4444',
            animation: wsConnected ? 'pulse 2s infinite' : 'none'
          }}>
            {wsConnected ? '● Connected' : '● Disconnected'}
          </span>
          <span style={{
            ...styles.badge,
            backgroundColor: networkMode === 'good' ? '#10b981' : 
                           networkMode === 'degraded' ? '#f59e0b' : '#ef4444'
          }}>
            Network: {networkMode.toUpperCase()}
          </span>
          <span style={styles.badge}>
            🕒 {currentTime.toLocaleTimeString()}
          </span>
        </div>
      </div>

      {/* Main Content */}
      <div style={styles.content}>
        {/* Left: Map */}
        <div style={styles.mapContainer}>
          <MapView incidents={incidents} resources={resources} />
        </div>

        {/* Right: Controls and Panels */}
        <div style={styles.sidebar}>
          <NetworkControls 
            currentMode={networkMode}
            onModeChange={handleNetworkModeChange}
          />
          
          {/* Surge Mode Alert */}
          {intelligenceData && intelligenceData.surge && (
            <SurgeModeAlert surgeMetrics={intelligenceData.surge} />
          )}
          
          {/* Network Health Metrics */}
          <NetworkMetricsPanel 
            networkMode={networkMode} 
            incidents={incidents}
            queueDepth={queueDepth}
          />
          
          {/* Intelligence Status */}
          {intelligenceData && (
            <IntelligenceStatusPanel intelligenceData={intelligenceData} />
          )}
          
          <StatisticsPanel incidents={incidents} resources={resources} />
          <ResourcePanel resources={resources} />
          <TimelineView incidents={incidents} />
          <IncidentList incidents={incidents} resources={resources} />
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.6; }
        }
      `}</style>
    </div>
  );
}

const styles = {
  container: {
    width: '100vw',
    height: '100vh',
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: '#f3f4f6',
  },
  header: {
    background: 'linear-gradient(135deg, #1f2937 0%, #111827 100%)',
    color: 'white',
    padding: '1rem 2rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    boxShadow: '0 4px 6px rgba(0,0,0,0.2)',
  },
  headerLeft: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
  },
  title: {
    fontSize: '1.75rem',
    fontWeight: 'bold',
    letterSpacing: '-0.025em',
  },
  subtitle: {
    fontSize: '0.875rem',
    color: '#d1d5db',
    fontWeight: '400',
  },
  headerInfo: {
    display: 'flex',
    gap: '1rem',
    alignItems: 'center',
  },
  badge: {
    padding: '0.5rem 1rem',
    borderRadius: '0.375rem',
    backgroundColor: '#374151',
    fontSize: '0.875rem',
    fontWeight: '600',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  content: {
    flex: 1,
    display: 'flex',
    overflow: 'hidden',
  },
  mapContainer: {
    flex: 1,
    position: 'relative',
    boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.05)',
  },
  sidebar: {
    width: '450px',
    backgroundColor: 'white',
    borderLeft: '2px solid #e5e7eb',
    display: 'flex',
    flexDirection: 'column',
    overflowY: 'auto',
    overflowX: 'hidden',
    boxShadow: '-4px 0 6px rgba(0,0,0,0.05)',
  }
};

export default Dashboard;
