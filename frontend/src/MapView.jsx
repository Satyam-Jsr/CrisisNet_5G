import React, { useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, Circle, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import DisasterOverlay from './DisasterOverlay';

// Fix Leaflet default icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Helper functions
const getIcon = (type) => {
  const icons = {
    fire: '🔥',
    accident: '🚗',
    flood: '🌊',
    medical: '🏥',
    other: '⚠️'
  };
  return icons[type] || '🚨';
};

const getResourceEmoji = (type) => {
  const emojis = {
    ambulance: '🚑',
    fire_truck: '🚒',
    police: '🚓'
  };
  return emojis[type] || '🚗';
};

// Create custom DivIcon for animated markers
const createIncidentIcon = (severity, type) => {
  const color = severity >= 4 ? '#dc2626' : severity >= 3 ? '#f97316' : '#f59e0b';
  const emoji = getIcon(type);
  
  return L.divIcon({
    className: 'custom-incident-marker',
    html: `
      <div style="position: relative;">
        <div class="pulse-ring" style="
          position: absolute;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: ${color};
          opacity: 0;
          animation: pulse 2s ease-out infinite;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
        "></div>
        <div style="
          position: relative;
          width: 40px;
          height: 40px;
          background: ${color};
          border: 3px solid white;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 20px;
          box-shadow: 0 4px 8px rgba(0,0,0,0.3);
          z-index: 1000;
        ">${emoji}</div>
      </div>
    `,
    iconSize: [40, 40],
    iconAnchor: [20, 20],
    popupAnchor: [0, -20]
  });
};

const createResourceIcon = (type, available) => {
  const emoji = getResourceEmoji(type);
  const color = available ? '#3b82f6' : '#9ca3af';
  const borderColor = available ? '#1d4ed8' : '#6b7280';
  
  return L.divIcon({
    className: 'custom-resource-marker',
    html: `
      <div style="position: relative;">
        ${!available ? `
          <div class="deployed-ring" style="
            position: absolute;
            width: 50px;
            height: 50px;
            border-radius: 50%;
            border: 3px solid #ef4444;
            opacity: 0;
            animation: pulse 1.5s ease-out infinite;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
          "></div>
        ` : ''}
        <div style="
          position: relative;
          width: 45px;
          height: 45px;
          background: ${color};
          border: 3px solid ${borderColor};
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 22px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.4);
          z-index: 999;
          ${!available ? 'animation: bounce 2s ease-in-out infinite;' : ''}
        ">${emoji}</div>
        ${!available ? `
          <div style="
            position: absolute;
            bottom: -8px;
            left: 50%;
            transform: translateX(-50%);
            background: #ef4444;
            color: white;
            padding: 2px 6px;
            border-radius: 10px;
            font-size: 8px;
            font-weight: bold;
            white-space: nowrap;
            box-shadow: 0 2px 4px rgba(0,0,0,0.3);
          ">ACTIVE</div>
        ` : ''}
      </div>
    `,
    iconSize: [45, 45],
    iconAnchor: [22, 22],
    popupAnchor: [0, -22]
  });
};

/**
 * Auto-fit bounds component
 */
function AutoFitBounds({ incidents, resources }) {
  const map = useMap();

  useEffect(() => {
    if (incidents.length > 0 || resources.length > 0) {
      const bounds = [];
      
      incidents.forEach(inc => {
        bounds.push([inc.latitude, inc.longitude]);
      });
      
      resources.forEach(res => {
        bounds.push([res.latitude, res.longitude]);
      });

      if (bounds.length > 0) {
        map.fitBounds(bounds, { padding: [50, 50] });
      }
    }
  }, [incidents, resources, map]);

  return null;
}

// Backend URL for mobile support - matches protocol (http/https)
const BACKEND_URL = window.location.hostname === 'localhost' 
  ? `${window.location.protocol}//localhost:8000` 
  : `${window.location.protocol}//${window.location.hostname}:8000`;

/**
 * MapView Component
 * Displays incidents (red) and resources (blue) on interactive map
 * Updates in real-time via WebSocket
 */
function MapView({ incidents, resources }) {
  const [routes, setRoutes] = useState({});
  const [loadingRoutes, setLoadingRoutes] = useState(false);
  const [resolvingIds, setResolvingIds] = useState(new Set());
  
  // Default center: Chennai, India
  const defaultCenter = [13.0827, 80.2707];
  
  // Handle incident resolution
  const handleResolve = async (incidentId) => {
    if (resolvingIds.has(incidentId)) return; // Prevent double-click
    
    if (!window.confirm('✅ Mark this incident as resolved?\n\nThis will free up the assigned resource.')) return;
    
    setResolvingIds(prev => new Set(prev).add(incidentId));
    
    try {
      const response = await fetch(`${BACKEND_URL}/incident/${incidentId}/resolve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log('✅ Incident resolved:', data);
        // WebSocket will handle UI update
      } else {
        alert('❌ Failed to resolve incident');
      }
    } catch (error) {
      console.error('Error resolving incident:', error);
      alert('Error: ' + error.message);
    } finally {
      setResolvingIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(incidentId);
        return newSet;
      });
    }
  };

  // Fetch routes for all active assignments
  useEffect(() => {
    const fetchRoutes = async () => {
      try {
        setLoadingRoutes(true);
        const response = await fetch(`${BACKEND_URL}/routes/all`);
        if (response.ok) {
          const data = await response.json();
          if (data.success) {
            setRoutes(data.routes);
          }
        }
      } catch (error) {
        console.error('Failed to fetch routes:', error);
      } finally {
        setLoadingRoutes(false);
      }
    };

    // Fetch routes when resources or incidents change
    if (resources.length > 0 && incidents.length > 0) {
      fetchRoutes();
    }
    
    // Refresh routes every 30 seconds
    const interval = setInterval(fetchRoutes, 30000);
    return () => clearInterval(interval);
  }, [resources, incidents]);

  const getSeverityColor = (severity) => {
    if (severity >= 4) return '#dc2626'; // red
    if (severity >= 3) return '#ea580c'; // orange
    return '#f59e0b'; // yellow
  };

  const severityColorStyle = (severity) => {
    const baseColor = getSeverityColor(severity);
    return {
      margin: '0 0 12px 0',
      color: baseColor,
      fontSize: '16px',
      fontWeight: 'bold',
      borderBottom: '2px solid ' + baseColor,
      paddingBottom: '8px'
    };
  };

  const resourceColorStyle = (available) => {
    const baseColor = available ? '#3b82f6' : '#6b7280';
    return {
      margin: '0 0 12px 0',
      color: baseColor,
      fontSize: '16px',
      fontWeight: 'bold',
      borderBottom: '2px solid ' + baseColor,
      paddingBottom: '8px'
    };
  };

  return (
    <>
      <style>{`
        @keyframes pulse {
          0% {
            transform: translate(-50%, -50%) scale(1);
            opacity: 0.7;
          }
          100% {
            transform: translate(-50%, -50%) scale(2);
            opacity: 0;
          }
        }
        
        @keyframes bounce {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-5px);
          }
        }
        
        @keyframes dashOffset {
          to {
            stroke-dashoffset: -20;
          }
        }
        
        .custom-incident-marker, .custom-resource-marker {
          background: transparent !important;
          border: none !important;
        }
        
        .route-line {
          animation: dashOffset 1s linear infinite;
        }
        
        .leaflet-popup-content-wrapper {
          border-radius: 12px;
          box-shadow: 0 8px 24px rgba(0,0,0,0.2);
        }
        
        .leaflet-popup-content {
          margin: 16px;
        }
      `}</style>

      <MapContainer
        center={defaultCenter}
        zoom={12}
        style={{ width: '100%', height: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Disaster Overlay - Mass Casualty Events & Blocked Areas */}
        <DisasterOverlay />

        {/* Auto-fit bounds */}
        <AutoFitBounds incidents={incidents} resources={resources} />

        {/* Incident Markers with animated circles and connection lines */}
        {incidents.filter(i => i.status !== 'resolved').map((incident) => {
          const incidentPos = [incident.latitude, incident.longitude];
          const assignedResource = resources.find(r => r.id === incident.assigned_resource_id);
          const severityColor = getSeverityColor(incident.severity);
          
          return (
            <React.Fragment key={incident.id}>
              {/* Pulsing circle around incident */}
              <Circle
                center={incidentPos}
                radius={200}
                pathOptions={{
                  color: severityColor,
                  fillColor: severityColor,
                  fillOpacity: 0.1,
                  weight: 2,
                  opacity: 0.4
                }}
              />
              
              {/* Actual route or fallback connection line */}
              {assignedResource && !assignedResource.available && (() => {
                const routeKey = `${assignedResource.id}->${incident.id}`;
                const routeData = routes[routeKey];
                
                // If we have real route data, show the actual path
                if (routeData && routeData.route && routeData.route.waypoints) {
                  return (
                    <>
                      {/* Actual road route */}
                      <Polyline
                        positions={routeData.route.waypoints}
                        pathOptions={{
                          color: routeData.color || '#3b82f6',
                          weight: 4,
                          opacity: 0.8,
                          className: 'route-line'
                        }}
                      />
                      {/* Start marker (mini) */}
                      <Circle
                        center={[assignedResource.latitude, assignedResource.longitude]}
                        radius={50}
                        pathOptions={{
                          color: '#10b981',
                          fillColor: '#10b981',
                          fillOpacity: 0.5,
                          weight: 2
                        }}
                      />
                      {/* End marker (mini) */}
                      <Circle
                        center={incidentPos}
                        radius={50}
                        pathOptions={{
                          color: '#ef4444',
                          fillColor: '#ef4444',
                          fillOpacity: 0.5,
                          weight: 2
                        }}
                      />
                    </>
                  );
                }
                
                // Fallback: straight line if route not available (more visible)
                return (
                  <Polyline
                    positions={[
                      [assignedResource.latitude, assignedResource.longitude],
                      incidentPos
                    ]}
                    pathOptions={{
                      color: severityColor,
                      weight: 3,
                      opacity: 0.7,
                      dashArray: '10, 8',
                      dashOffset: '0'
                    }}
                  />
                );
              })()}
              
              {/* Incident Marker */}
              <Marker
                position={incidentPos}
                icon={createIncidentIcon(incident.severity, incident.type)}
              >
                <Popup>
                  <div style={{ minWidth: '220px' }}>
                    <h3 style={severityColorStyle(incident.severity)}>
                      {getIcon(incident.type)} {incident.type.toUpperCase()}
                    </h3>
                    <div style={{ fontSize: '13px', lineHeight: '1.8' }}>
                      <p><strong>ID:</strong> <code>{incident.id}</code></p>
                      <p>
                        <strong>Severity:</strong>{' '}
                        <span style={{ 
                          backgroundColor: severityColor, 
                          color: 'white',
                          padding: '2px 8px',
                          borderRadius: '4px',
                          fontWeight: 'bold'
                        }}>
                          {incident.severity}/5
                        </span>
                      </p>
                      <p>
                        <strong>Status:</strong>{' '}
                        <span style={{ 
                          color: incident.status === 'assigned' ? '#10b981' : '#f59e0b',
                          fontWeight: 'bold'
                        }}>
                          {incident.status === 'assigned' ? '✓ ' : '⏳ '}
                          {incident.status.toUpperCase()}
                        </span>
                      </p>
                      {incident.assigned_resource_id && (
                        <>
                          <p>
                            <strong>Assigned:</strong>{' '}
                            <span style={{ 
                              backgroundColor: '#dbeafe',
                              padding: '2px 6px',
                              borderRadius: '4px',
                              fontWeight: '600'
                            }}>
                              {incident.assigned_resource_id}
                            </span>
                          </p>
                          
                          {/* Route information if available */}
                          {(() => {
                            const routeKey = `${incident.assigned_resource_id}->${incident.id}`;
                            const routeData = routes[routeKey];
                            
                            if (routeData && routeData.route) {
                              return (
                                <div style={{
                                  backgroundColor: '#f0fdf4',
                                  border: '1px solid #86efac',
                                  borderRadius: '6px',
                                  padding: '8px',
                                  marginTop: '8px'
                                }}>
                                  <div style={{ 
                                    fontSize: '11px', 
                                    color: '#166534',
                                    fontWeight: 'bold',
                                    marginBottom: '4px'
                                  }}>
                                    🚗 ROUTE INFO
                                  </div>
                                  <div style={{ fontSize: '12px', color: '#15803d' }}>
                                    <strong>ETA:</strong> {routeData.eta_display || `${routeData.route.duration_minutes} min`}
                                    <br />
                                    <strong>Distance:</strong> {routeData.route.distance_km} km
                                    <br />
                                    <strong>Speed:</strong> {routeData.route.vehicle_speed} km/h
                                  </div>
                                  <div style={{
                                    fontSize: '10px',
                                    color: '#16a34a',
                                    marginTop: '4px',
                                    fontStyle: 'italic'
                                  }}>
                                    Via road network
                                  </div>
                                </div>
                              );
                            }
                            
                            // Show loading or fallback
                            if (loadingRoutes) {
                              return (
                                <div style={{
                                  fontSize: '11px',
                                  color: '#6b7280',
                                  fontStyle: 'italic',
                                  marginTop: '4px'
                                }}>
                                  📍 Calculating route...
                                </div>
                              );
                            }
                            
                            return null;
                          })()}
                        </>
                      )}
                      <p style={{ 
                        fontSize: '11px', 
                        color: '#6b7280', 
                        marginTop: '8px',
                        paddingTop: '8px',
                        borderTop: '1px solid #e5e7eb'
                      }}>
                        🕒 {new Date(incident.timestamp).toLocaleString()}
                      </p>
                      
                      {/* Resolve Button */}
                      {incident.status !== 'resolved' && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleResolve(incident.id);
                          }}
                          disabled={resolvingIds.has(incident.id)}
                          style={{
                            width: '100%',
                            marginTop: '10px',
                            padding: '10px',
                            background: resolvingIds.has(incident.id)
                              ? 'linear-gradient(135deg, #9ca3af 0%, #6b7280 100%)'
                              : 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: resolvingIds.has(incident.id) ? 'not-allowed' : 'pointer',
                            fontSize: '14px',
                            fontWeight: 'bold',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '8px',
                            transition: 'all 0.2s',
                            boxShadow: resolvingIds.has(incident.id) ? 'none' : '0 2px 4px rgba(16, 185, 129, 0.3)'
                          }}
                          onMouseEnter={(e) => {
                            if (!resolvingIds.has(incident.id)) {
                              e.target.style.transform = 'scale(1.03)';
                              e.target.style.boxShadow = '0 4px 8px rgba(16, 185, 129, 0.4)';
                            }
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.transform = 'scale(1)';
                            e.target.style.boxShadow = resolvingIds.has(incident.id) ? 'none' : '0 2px 4px rgba(16, 185, 129, 0.3)';
                          }}
                        >
                          <span style={{ fontSize: '18px' }}>✅</span>
                          {resolvingIds.has(incident.id) ? 'Resolving...' : 'Mark as Resolved'}
                        </button>
                      )}
                    </div>
                  </div>
                </Popup>
              </Marker>
            </React.Fragment>
          );
        })}

        {/* Resource Markers */}
        {resources.map((resource) => (
          <Marker
            key={resource.id}
            position={[resource.latitude, resource.longitude]}
            icon={createResourceIcon(resource.type, resource.available)}
          >
            <Popup>
              <div style={{ minWidth: '200px' }}>
                <h3 style={resourceColorStyle(resource.available)}>
                  {getResourceEmoji(resource.type)} {resource.type.replace('_', ' ').toUpperCase()}
                </h3>
                <div style={{ fontSize: '13px', lineHeight: '1.8' }}>
                  <p><strong>ID:</strong> <code>{resource.id}</code></p>
                  <p>
                    <strong>Status:</strong>{' '}
                    <span style={{ 
                      color: resource.available ? '#10b981' : '#ef4444',
                      fontWeight: 'bold',
                      backgroundColor: resource.available ? '#d1fae5' : '#fee2e2',
                      padding: '4px 8px',
                      borderRadius: '4px',
                      display: 'inline-block'
                    }}>
                      {resource.available ? '● READY' : '● DEPLOYED'}
                    </span>
                  </p>
                  {!resource.available && (
                    <p style={{
                      backgroundColor: '#fef3c7',
                      color: '#92400e',
                      padding: '8px',
                      borderRadius: '4px',
                      marginTop: '8px',
                      fontSize: '12px',
                      fontWeight: '600'
                    }}>
                      ⚡ Active Response Mission
                    </p>
                  )}
               </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </>
  );
}

export default MapView;
