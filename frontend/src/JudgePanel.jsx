import React, { useState, useEffect } from 'react';
import './JudgePanel.css';

const API_URL = window.location.hostname === 'localhost' 
  ? `${window.location.protocol}//localhost:8000` 
  : `${window.location.protocol}//${window.location.hostname}:8000`;

function JudgePanel() {
  const [selectedScenario, setSelectedScenario] = useState('');
  const [blockType, setBlockType] = useState('area');
  const [customIncident, setCustomIncident] = useState({
    type: 'medical',
    severity: 'high',
    lat: 13.0827,
    lon: 80.2707,
    description: ''
  });
  const [blockArea, setBlockArea] = useState({
    center_lat: 13.0827,
    center_lon: 80.2707,
    radius_km: 0.5,
    reason: 'Test blockage',
    duration_minutes: 60
  });
  const [message, setMessage] = useState('');
  const [isVisible, setIsVisible] = useState(false);
  const [incidents, setIncidents] = useState([]);
  const [resolvingIds, setResolvingIds] = useState(new Set());

  // Fetch incidents when panel becomes visible
  useEffect(() => {
    if (isVisible) {
      fetchIncidents();
      const interval = setInterval(fetchIncidents, 2000);
      return () => clearInterval(interval);
    }
  }, [isVisible]);

  const fetchIncidents = async () => {
    try {
      const response = await fetch(`${API_URL}/incidents`);
      const data = await response.json();
      setIncidents(data);
    } catch (error) {
      console.error('Failed to fetch incidents:', error);
    }
  };

  const handleResolveIncident = async (incidentId) => {
    if (!window.confirm(`Resolve incident ${incidentId}?`)) {
      return;
    }

    setResolvingIds(prev => new Set([...prev, incidentId]));

    try {
      const response = await fetch(`${API_URL}/incident/${incidentId}/resolve`, {
        method: 'POST'
      });
      
      if (response.ok) {
        setMessage(`✅ Incident ${incidentId} resolved!`);
        fetchIncidents();
      } else {
        throw new Error('Failed to resolve');
      }
    } catch (error) {
      setMessage(`❌ Error resolving incident: ${error.message}`);
    } finally {
      setResolvingIds(prev => {
        const next = new Set(prev);
        next.delete(incidentId);
        return next;
      });
    }
  };

  const handleTriggerScenario = async (scenario) => {
    try {
      const response = await fetch(`${API_URL}/judge/scenario/${scenario}`, {
        method: 'POST'
      });
      const data = await response.json();
      
      if (data.success) {
        setMessage(`✅ Scenario "${scenario}" triggered successfully!`);
      }
    } catch (error) {
      setMessage(`❌ Error: ${error.message}`);
    }
  };

  const handleInjectIncident = async () => {
    try {
      const response = await fetch(`${API_URL}/judge/inject/crisis`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Custom Incident',
          incidents: [customIncident]
        })
      });
      const data = await response.json();
      
      if (data.success) {
        setMessage(`✅ Injected custom incident!`);
      }
    } catch (error) {
      setMessage(`❌ Error: ${error.message}`);
    }
  };

  const handleBlockArea = async () => {
    try {
      const response = await fetch(`${API_URL}/judge/block/route`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: blockType,
          ...blockArea
        })
      });
      const data = await response.json();
      
      if (data.success) {
        setMessage(`✅ ${blockType === 'area' ? 'Area' : 'Route'} blocked!`);
      }
    } catch (error) {
      setMessage(`❌ Error: ${error.message}`);
    }
  };

  const scenarios = [
    { id: 'building_collapse', name: '🏢 Building Collapse', color: '#e74c3c' },
    { id: 'train_derailment', name: '🚂 Train Derailment', color: '#e67e22' },
    { id: 'explosion', name: '💥 Industrial Explosion', color: '#c0392b' },
    { id: 'flood', name: '🌊 Flash Flood', color: '#3498db' },
    { id: 'gas_leak', name: '☢️ Gas Leak', color: '#f39c12' }
  ];

  return (
    <div className="judge-panel-container">
      <button 
        className="judge-toggle"
        onClick={() => setIsVisible(!isVisible)}
      >
        👨‍⚖️ JUDGE CONTROL
      </button>

      {isVisible && (
        <div className="judge-panel">
          <div className="judge-panel-header">
            <h2>👨‍⚖️ Judge Control Panel</h2>
            <p>Inject crisis scenarios for testing</p>
          </div>

          {message && (
            <div className={`judge-message ${message.includes('✅') ? 'success' : 'error'}`}>
              {message}
            </div>
          )}

          {/* Active Incidents Management */}
          <div className="judge-section" style={{backgroundColor: '#e8f5e9', borderLeft: '4px solid #4caf50'}}>
            <h3>📋 Active Incidents ({incidents.filter(i => i.status !== 'resolved').length})</h3>
            <div style={{maxHeight: '400px', overflowY: 'auto'}}>
              {incidents.filter(i => i.status !== 'resolved').length === 0 ? (
                <p style={{textAlign: 'center', color: '#666', padding: '1rem'}}>
                  No active incidents
                </p>
              ) : (
                incidents
                  .filter(i => i.status !== 'resolved')
                  .slice()
                  .reverse()
                  .map(incident => (
                    <div 
                      key={incident.id}
                      style={{
                        padding: '0.75rem',
                        marginBottom: '0.5rem',
                        backgroundColor: 'white',
                        border: '1px solid #ddd',
                        borderRadius: '4px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}
                    >
                      <div style={{flex: 1}}>
                        <div style={{fontWeight: 'bold', marginBottom: '0.25rem'}}>
                          {incident.type === 'medical' && '🚑'} 
                          {incident.type === 'fire' && '🚒'} 
                          {incident.type === 'security' && '🚓'} 
                          {' '}{incident.id}
                        </div>
                        <div style={{fontSize: '0.85rem', color: '#666'}}>
                          Severity: {incident.severity} | Status: {incident.status}
                          {incident.assigned_resource_id && ` | Resource: ${incident.assigned_resource_id}`}
                        </div>
                      </div>
                      <button
                        onClick={() => handleResolveIncident(incident.id)}
                        disabled={resolvingIds.has(incident.id)}
                        style={{
                          padding: '0.5rem 1rem',
                          backgroundColor: resolvingIds.has(incident.id) ? '#ccc' : '#4caf50',
                          color: 'white',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: resolvingIds.has(incident.id) ? 'not-allowed' : 'pointer',
                          fontWeight: 'bold',
                          fontSize: '0.85rem'
                        }}
                      >
                        {resolvingIds.has(incident.id) ? 'Resolving...' : '✓ Resolve'}
                      </button>
                    </div>
                  ))
              )}
            </div>
          </div>

          {/* Predefined Scenarios */}
          <div className="judge-section">
            <h3>🎭 Predefined Scenarios</h3>
            <div className="scenario-grid">
              {scenarios.map(scenario => (
                <button
                  key={scenario.id}
                  className="scenario-button"
                  style={{ borderColor: scenario.color }}
                  onClick={() => handleTriggerScenario(scenario.id)}
                >
                  {scenario.name}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Incident Injection */}
          <div className="judge-section">
            <h3>💉 Inject Custom Incident</h3>
            <div className="form-grid">
              <div className="form-group">
                <label>Type:</label>
                <select 
                  value={customIncident.type}
                  onChange={(e) => setCustomIncident({...customIncident, type: e.target.value})}
                >
                  <option value="medical">Medical</option>
                  <option value="fire">Fire</option>
                  <option value="security">Security</option>
                </select>
              </div>

              <div className="form-group">
                <label>Severity:</label>
                <select 
                  value={customIncident.severity}
                  onChange={(e) => setCustomIncident({...customIncident, severity: e.target.value})}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>

              <div className="form-group">
                <label>Latitude:</label>
                <input 
                  type="number" 
                  step="0.0001"
                  value={customIncident.lat}
                  onChange={(e) => setCustomIncident({...customIncident, lat: parseFloat(e.target.value)})}
                />
              </div>

              <div className="form-group">
                <label>Longitude:</label>
                <input 
                  type="number" 
                  step="0.0001"
                  value={customIncident.lon}
                  onChange={(e) => setCustomIncident({...customIncident, lon: parseFloat(e.target.value)})}
                />
              </div>

              <div className="form-group full-width">
                <label>Description:</label>
                <input 
                  type="text" 
                  placeholder="Incident description"
                  value={customIncident.description}
                  onChange={(e) => setCustomIncident({...customIncident, description: e.target.value})}
                />
              </div>
            </div>
            <button className="inject-button" onClick={handleInjectIncident}>
              💉 Inject Incident
            </button>
          </div>

          {/* Block Area/Route */}
          <div className="judge-section">
            <h3>🚧 Block Area/Route</h3>
            <div className="form-grid">
              <div className="form-group">
                <label>Block Type:</label>
                <select 
                  value={blockType}
                  onChange={(e) => setBlockType(e.target.value)}
                >
                  <option value="area">Area (Circular)</option>
                  <option value="route">Route (Line)</option>
                </select>
              </div>

              <div className="form-group">
                <label>Center Lat:</label>
                <input 
                  type="number" 
                  step="0.0001"
                  value={blockArea.center_lat}
                  onChange={(e) => setBlockArea({...blockArea, center_lat: parseFloat(e.target.value)})}
                />
              </div>

              <div className="form-group">
                <label>Center Lon:</label>
                <input 
                  type="number" 
                  step="0.0001"
                  value={blockArea.center_lon}
                  onChange={(e) => setBlockArea({...blockArea, center_lon: parseFloat(e.target.value)})}
                />
              </div>

              <div className="form-group">
                <label>Radius (km):</label>
                <input 
                  type="number" 
                  step="0.1"
                  value={blockArea.radius_km}
                  onChange={(e) => setBlockArea({...blockArea, radius_km: parseFloat(e.target.value)})}
                />
              </div>

              <div className="form-group">
                <label>Duration (min):</label>
                <input 
                  type="number" 
                  value={blockArea.duration_minutes}
                  onChange={(e) => setBlockArea({...blockArea, duration_minutes: parseInt(e.target.value)})}
                />
              </div>

              <div className="form-group full-width">
                <label>Reason:</label>
                <input 
                  type="text" 
                  value={blockArea.reason}
                  onChange={(e) => setBlockArea({...blockArea, reason: e.target.value})}
                />
              </div>
            </div>
            <button className="block-button" onClick={handleBlockArea}>
              🚧 Block {blockType === 'area' ? 'Area' : 'Route'}
            </button>
          </div>

          {/* Quick Actions */}
          <div className="judge-section">
            <h3>⚡ Quick Actions</h3>
            <div className="quick-actions">
              <button 
                className="quick-action-btn"
                onClick={() => window.open(`${API_URL}/judge/blocks`, '_blank')}
              >
                📊 View Blocks
              </button>
              <button 
                className="quick-action-btn"
                onClick={() => window.open(`${API_URL}/judge/mass_casualty`, '_blank')}
              >
                🚨 View Mass Casualties
              </button>
              <button 
                className="quick-action-btn"
                onClick={() => window.open(`${API_URL}/judge/duplicate_stats`, '_blank')}
              >
                📋 View Duplicate Stats
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default JudgePanel;
