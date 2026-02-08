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
import { getBackendUrl, getWebSocketUrl } from './config';

const BACKEND_URL = getBackendUrl();
const WS_URL = getWebSocketUrl();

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
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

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
          // Update freed resource with restored position
          if (data.freed_resource) {
            setResources(prev => prev.map(r => 
              r.id === data.freed_resource.id ? data.freed_resource : r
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
          <span style={styles.subtitle}>Real-Time Disaster Response Command Center</span>
        </div>
        <div style={styles.headerRight}>
          <div style={styles.statusGroup}>
            <div style={{
              ...styles.statusBadge,
              backgroundColor: wsConnected ? '#10b981' : '#ef4444',
            }}>
              <span style={styles.statusDot}>●</span>
              {wsConnected ? 'Connected' : 'Disconnected'}
            </div>
            <div style={{
              ...styles.statusBadge,
              backgroundColor: networkMode === 'good' ? '#10b981' : 
                             networkMode === 'degraded' ? '#f59e0b' : '#ef4444'
            }}>
              <span style={styles.statusDot}>●</span>
              {networkMode.toUpperCase()}
            </div>
          </div>
          <div style={styles.clockBadge}>
            <span style={styles.clockIcon}>🕒</span>
            {currentTime.toLocaleTimeString()}
          </div>
        </div>
      </div>

      {/* Surge Mode Alert - Top Banner */}
      {intelligenceData && intelligenceData.surge && (
        <SurgeModeAlert surgeMetrics={intelligenceData.surge} />
      )}

      {/* Main Content */}
      <div style={styles.mainContent}>
        {/* Map Section */}
        <div style={styles.mapSection}>
          <MapView incidents={incidents} resources={resources} />
          
          {/* Quick Stats Overlay */}
          <div style={styles.quickStats}>
            <div style={styles.statCard}>
              <div style={styles.statIcon}>🚨</div>
              <div style={styles.statInfo}>
                <div style={styles.statValue}>{incidents.filter(i => i.status === 'pending').length}</div>
                <div style={styles.statLabel}>Active</div>
              </div>
            </div>
            <div style={styles.statCard}>
              <div style={styles.statIcon}>🚑</div>
              <div style={styles.statInfo}>
                <div style={styles.statValue}>{resources.filter(r => r.available).length}</div>
                <div style={styles.statLabel}>Available</div>
              </div>
            </div>
            <div style={styles.statCard}>
              <div style={styles.statIcon}>⚡</div>
              <div style={styles.statInfo}>
                <div style={styles.statValue}>{incidents.filter(i => i.severity >= 4).length}</div>
                <div style={styles.statLabel}>Critical</div>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar with Tabs */}
        <div style={{
          ...styles.sidebar,
          width: sidebarCollapsed ? '60px' : '420px',
        }}>
          {/* Collapse Toggle */}
          <button 
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            style={styles.collapseBtn}
            title={sidebarCollapsed ? "Expand Panel" : "Collapse Panel"}
          >
            {sidebarCollapsed ? '→' : '←'}
          </button>

          {!sidebarCollapsed && (
            <>
              {/* Tab Navigation */}
              <div style={styles.tabNav}>
                <button
                  onClick={() => setActiveTab('overview')}
                  style={{
                    ...styles.tab,
                    ...(activeTab === 'overview' ? styles.tabActive : {})
                  }}
                >
                  📊 Overview
                </button>
                <button
                  onClick={() => setActiveTab('incidents')}
                  style={{
                    ...styles.tab,
                    ...(activeTab === 'incidents' ? styles.tabActive : {})
                  }}
                >
                  🚨 Incidents
                </button>
                <button
                  onClick={() => setActiveTab('resources')}
                  style={{
                    ...styles.tab,
                    ...(activeTab === 'resources' ? styles.tabActive : {})
                  }}
                >
                  🚑 Resources
                </button>
                <button
                  onClick={() => setActiveTab('network')}
                  style={{
                    ...styles.tab,
                    ...(activeTab === 'network' ? styles.tabActive : {})
                  }}
                >
                  📡 Network
                </button>
              </div>

              {/* Tab Content */}
              <div style={styles.tabContent}>
                {activeTab === 'overview' && (
                  <div style={styles.tabPanel}>
                    <StatisticsPanel incidents={incidents} resources={resources} />
                    {intelligenceData && (
                      <IntelligenceStatusPanel intelligenceData={intelligenceData} />
                    )}
                    <TimelineView incidents={incidents} />
                  </div>
                )}

                {activeTab === 'incidents' && (
                  <div style={styles.tabPanel}>
                    <IncidentList incidents={incidents} resources={resources} />
                  </div>
                )}

                {activeTab === 'resources' && (
                  <div style={styles.tabPanel}>
                    <ResourcePanel resources={resources} />
                  </div>
                )}

                {activeTab === 'network' && (
                  <div style={styles.tabPanel}>
                    <NetworkControls 
                      currentMode={networkMode}
                      onModeChange={handleNetworkModeChange}
                    />
                    <NetworkMetricsPanel 
                      networkMode={networkMode} 
                      incidents={incidents}
                      queueDepth={queueDepth}
                    />
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }
        @keyframes slideIn {
          from { transform: translateY(-20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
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
    backgroundColor: '#f8fafc',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  header: {
    background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
    color: 'white',
    padding: '1.25rem 2rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
    borderBottom: '1px solid rgba(255,255,255,0.1)',
  },
  headerLeft: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.375rem',
  },
  title: {
    fontSize: '1.875rem',
    fontWeight: '700',
    letterSpacing: '-0.025em',
    margin: 0,
    textShadow: '0 2px 4px rgba(0,0,0,0.2)',
  },
  subtitle: {
    fontSize: '0.875rem',
    color: '#cbd5e1',
    fontWeight: '500',
    letterSpacing: '0.025em',
  },
  headerRight: {
    display: 'flex',
    gap: '1.5rem',
    alignItems: 'center',
  },
  statusGroup: {
    display: 'flex',
    gap: '0.75rem',
  },
  statusBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.625rem 1rem',
    borderRadius: '9999px',
    fontSize: '0.8125rem',
    fontWeight: '700',
    color: 'white',
    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  statusDot: {
    fontSize: '0.625rem',
    animation: 'pulse 2s infinite',
  },
  clockBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.625rem 1rem',
    borderRadius: '0.5rem',
    backgroundColor: 'rgba(255,255,255,0.1)',
    fontSize: '0.875rem',
    fontWeight: '600',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255,255,255,0.2)',
  },
  clockIcon: {
    fontSize: '1rem',
  },
  mainContent: {
    flex: 1,
    display: 'flex',
    overflow: 'hidden',
    gap: 0,
  },
  mapSection: {
    flex: 1,
    position: 'relative',
    backgroundColor: '#e2e8f0',
  },
  quickStats: {
    position: 'absolute',
    top: '1.5rem',
    left: '1.5rem',
    display: 'flex',
    gap: '1rem',
    zIndex: 500,
    animation: 'slideIn 0.5s ease-out',
  },
  statCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    padding: '1rem 1.25rem',
    backgroundColor: 'white',
    borderRadius: '0.75rem',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    border: '1px solid #e2e8f0',
    backdropFilter: 'blur(10px)',
    minWidth: '140px',
  },
  statIcon: {
    fontSize: '2rem',
  },
  statInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.125rem',
  },
  statValue: {
    fontSize: '1.75rem',
    fontWeight: '700',
    color: '#0f172a',
    lineHeight: 1,
  },
  statLabel: {
    fontSize: '0.75rem',
    color: '#64748b',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  sidebar: {
    backgroundColor: 'white',
    borderLeft: '1px solid #e2e8f0',
    display: 'flex',
    flexDirection: 'column',
    position: 'relative',
    transition: 'width 0.3s ease',
    boxShadow: '-4px 0 12px rgba(0,0,0,0.08)',
  },
  collapseBtn: {
    position: 'absolute',
    left: '-16px',
    top: '50%',
    transform: 'translateY(-50%)',
    width: '32px',
    height: '64px',
    backgroundColor: 'white',
    border: '1px solid #e2e8f0',
    borderRadius: '0.5rem 0 0 0.5rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1rem',
    color: '#64748b',
    boxShadow: '-2px 0 8px rgba(0,0,0,0.08)',
    transition: 'all 0.2s ease',
    zIndex: 10,
  },
  tabNav: {
    display: 'flex',
    backgroundColor: '#f8fafc',
    borderBottom: '2px solid #e2e8f0',
    padding: '0.5rem',
    gap: '0.25rem',
  },
  tab: {
    flex: 1,
    padding: '0.75rem 0.5rem',
    backgroundColor: 'transparent',
    border: 'none',
    borderRadius: '0.5rem',
    fontSize: '0.8125rem',
    fontWeight: '600',
    color: '#64748b',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    whiteSpace: 'nowrap',
  },
  tabActive: {
    backgroundColor: 'white',
    color: '#0f172a',
    boxShadow: '0 2px 4px rgba(0,0,0,0.06)',
  },
  tabContent: {
    flex: 1,
    overflowY: 'auto',
    overflowX: 'hidden',
  },
  tabPanel: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    padding: '1rem',
  },
};

export default Dashboard;
