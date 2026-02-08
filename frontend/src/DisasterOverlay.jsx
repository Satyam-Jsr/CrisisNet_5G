import React, { useState, useEffect } from 'react';
import { Circle, Popup } from 'react-leaflet';

const API_URL = window.location.hostname === 'localhost' 
  ? `${window.location.protocol}//localhost:8000` 
  : `${window.location.protocol}//${window.location.hostname}:8000`;

/**
 * DisasterOverlay - Shows mass casualty events and blocked areas on the map
 */
function DisasterOverlay() {
  const [massEvents, setMassEvents] = useState([]);
  const [blocks, setBlocks] = useState({
    area_blocks: [],
    route_blocks: []
  });

  // Fetch mass casualty events
  useEffect(() => {
    const fetchMassEvents = async () => {
      try {
        const response = await fetch(`${API_URL}/judge/mass_casualty`);
        if (response.ok) {
          const data = await response.json();
          setMassEvents(data.active_events || []);
        }
      } catch (error) {
        console.error('Failed to fetch mass casualty events:', error);
      }
    };

    fetchMassEvents();
    const interval = setInterval(fetchMassEvents, 5000); // Update every 5 seconds
    return () => clearInterval(interval);
  }, []);

  // Fetch blocked areas
  useEffect(() => {
    const fetchBlocks = async () => {
      try {
        const response = await fetch(`${API_URL}/judge/blocks`);
        if (response.ok) {
          const data = await response.json();
          setBlocks({
            area_blocks: data.area_blocks || [],
            route_blocks: data.route_blocks || []
          });
        }
      } catch (error) {
        console.error('Failed to fetch blocks:', error);
      }
    };

    fetchBlocks();
    const interval = setInterval(fetchBlocks, 5000);
    return () => clearInterval(interval);
  }, []);

  const getSeverityColor = (level) => {
    switch (level) {
      case 'catastrophic':
        return '#8b0000'; // Dark red
      case 'severe':
        return '#dc143c'; // Crimson
      case 'major':
        return '#ff4500'; // Orange red
      case 'moderate':
        return '#ffa500'; // Orange
      default:
        return '#ffcc00'; // Yellow
    }
  };

  return (
    <>
      {/* Mass Casualty Event Zones */}
      {massEvents.map((event) => (
        <Circle
          key={event.id}
          center={event.center}
          radius={event.radius_km * 1000} // Convert km to meters
          pathOptions={{
            color: getSeverityColor(event.severity_level),
            fillColor: getSeverityColor(event.severity_level),
            fillOpacity: 0.2,
            weight: 3,
            dashArray: '10, 10'
          }}
        >
          <Popup>
            <div style={{
              padding: '10px',
              minWidth: '200px',
              fontFamily: 'Arial, sans-serif'
            }}>
              <h3 style={{
                margin: '0 0 10px 0',
                color: getSeverityColor(event.severity_level),
                fontSize: '16px',
                fontWeight: 'bold'
              }}>
                🚨 MASS CASUALTY EVENT
              </h3>
              <div style={{ fontSize: '14px', lineHeight: '1.6' }}>
                <p style={{ margin: '5px 0' }}>
                  <strong>Type:</strong> {event.primary_type}
                </p>
                <p style={{ margin: '5px 0' }}>
                  <strong>Severity:</strong>{' '}
                  <span style={{ color: getSeverityColor(event.severity_level) }}>
                    {event.severity_level.toUpperCase()}
                  </span>
                </p>
                <p style={{ margin: '5px 0' }}>
                  <strong>Total Incidents:</strong> {event.total_incidents}
                </p>
                <p style={{ margin: '5px 0' }}>
                  <strong>Critical:</strong> {event.critical_count} | 
                  <strong> High:</strong> {event.high_count}
                </p>
                <p style={{ margin: '5px 0' }}>
                  <strong>Priority Score:</strong> {event.priority_score}
                </p>
                <p style={{ margin: '5px 0' }}>
                  <strong>Radius:</strong> {event.radius_km} km
                </p>
                <div style={{
                  marginTop: '10px',
                  padding: '8px',
                  background: '#fff3cd',
                  border: '1px solid #ffc107',
                  borderRadius: '4px'
                }}>
                  <strong>Required Resources:</strong>
                  <ul style={{ margin: '5px 0', paddingLeft: '20px' }}>
                    {Object.entries(event.required_resources).map(([type, count]) => (
                      <li key={type}>
                        {type}: {count}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </Popup>
        </Circle>
      ))}

      {/* Blocked Areas */}
      {blocks.area_blocks.map((block) => (
        block.is_active && (
          <Circle
            key={block.id}
            center={block.center}
            radius={block.radius_km * 1000}
            pathOptions={{
              color: '#ff6b6b',
              fillColor: '#ff6b6b',
              fillOpacity: 0.3,
              weight: 4,
              dashArray: '5, 10'
            }}
          >
            <Popup>
              <div style={{
                padding: '10px',
                minWidth: '180px',
                fontFamily: 'Arial, sans-serif'
              }}>
                <h3 style={{
                  margin: '0 0 10px 0',
                  color: '#ff6b6b',
                  fontSize: '16px',
                  fontWeight: 'bold'
                }}>
                  🚧 BLOCKED AREA
                </h3>
                <div style={{ fontSize: '14px', lineHeight: '1.6' }}>
                  <p style={{ margin: '5px 0' }}>
                    <strong>Reason:</strong> {block.reason}
                  </p>
                  <p style={{ margin: '5px 0' }}>
                    <strong>Radius:</strong> {block.radius_km} km
                  </p>
                  <p style={{ margin: '5px 0', fontSize: '12px', color: '#666' }}>
                    Blocked: {new Date(block.blocked_at).toLocaleTimeString()}
                  </p>
                  <p style={{ margin: '5px 0', fontSize: '12px', color: '#666' }}>
                    Expires: {new Date(block.expires_at).toLocaleTimeString()}
                  </p>
                </div>
              </div>
            </Popup>
          </Circle>
        )
      ))}
    </>
  );
}

export default DisasterOverlay;
