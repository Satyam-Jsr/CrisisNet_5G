import React, { useState } from 'react';
import { AllocationReasonTooltip } from './IntelligenceComponents';

/**
 * IncidentList Component
 * Displays all reported incidents with assignment details
 */
function IncidentList({ incidents, resources }) {
  const [selectedIncidentId, setSelectedIncidentId] = useState(null);
  const [showTooltip, setShowTooltip] = useState(false);
  const [resolvingIds, setResolvingIds] = useState(new Set());
  
  const BACKEND_URL = `${window.location.protocol}//${window.location.hostname}:8000`;
  
  const getResourceById = (id) => {
    return resources.find(r => r.id === id);
  };
  
  const handleResolve = async (incidentId) => {
    if (resolvingIds.has(incidentId)) return; // Prevent double-click
    
    if (!window.confirm('Mark this incident as resolved?')) return;
    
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
        alert('Failed to resolve incident');
      }
    } catch (error) {
      console.error('Error resolving incident:', error);
      alert('Error resolving incident: ' + error.message);
    } finally {
      setResolvingIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(incidentId);
        return newSet;
      });
    }
  };

  const getSeverityStyle = (severity) => {
    if (severity >= 4) return { backgroundColor: '#fecaca', color: '#991b1b' };
    if (severity >= 3) return { backgroundColor: '#fed7aa', color: '#9a3412' };
    return { backgroundColor: '#fef3c7', color: '#92400e' };
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'assigned':
        return { backgroundColor: '#d1fae5', color: '#065f46' };
      case 'pending':
        return { backgroundColor: '#e0e7ff', color: '#3730a3' };
      default:
        return { backgroundColor: '#f3f4f6', color: '#374151' };
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2 style={styles.title}>Active Incidents</h2>
        <span style={styles.count}>{incidents.filter(i => i.status !== 'resolved').length}</span>
      </div>

      <div style={styles.list}>
        {incidents.filter(i => i.status !== 'resolved').length === 0 ? (
          <div style={styles.empty}>
            <p>No incidents reported yet</p>
            <p style={{ fontSize: '0.875rem', color: '#9ca3af', marginTop: '0.5rem' }}>
              Incidents will appear here in real-time
            </p>
          </div>
        ) : (
          incidents.filter(i => i.status !== 'resolved').slice().reverse().map((incident) => {
            const resource = incident.assigned_resource_id 
              ? getResourceById(incident.assigned_resource_id)
              : null;

            return (
              <div key={incident.id} style={styles.card}>
                <div style={styles.cardHeader}>
                  <span style={styles.incidentType}>{incident.type}</span>
                  <span style={{
                    ...styles.badge,
                    ...getSeverityStyle(incident.severity)
                  }}>
                    Severity: {incident.severity}
                  </span>
                </div>

                <div style={styles.cardBody}>
                  <div style={styles.row}>
                    <span style={styles.label}>ID:</span>
                    <span style={styles.value}>{incident.id}</span>
                  </div>

                  <div style={styles.row}>
                    <span style={styles.label}>Status:</span>
                    <span style={{
                      ...styles.badge,
                      ...getStatusStyle(incident.status)
                    }}>
                      {incident.status}
                    </span>
                  </div>

                  {resource && (
                    <div style={styles.row}>
                      <span style={styles.label}>Assigned:</span>
                      <span style={styles.value}>
                        {resource.id} ({resource.type.replace('_', ' ')})
                      </span>
                    </div>
                  )}
                  
                  {incident.assigned_resource_id && (
                    <button
                      onClick={() => {
                        setSelectedIncidentId(incident.id);
                        setShowTooltip(true);
                      }}
                      style={{
                        marginTop: '8px',
                        width: '100%',
                        padding: '8px',
                        background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px'
                      }}
                      onMouseEnter={(e) => e.target.style.transform = 'scale(1.02)'}
                      onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                    >
                      <span style={{ fontSize: '14px' }}>🧠</span>
                      View Allocation Reasoning
                    </button>
                  )}

                  <div style={styles.row}>
                    <span style={styles.label}>Location:</span>
                    <span style={styles.value}>
                      {incident.latitude.toFixed(4)}, {incident.longitude.toFixed(4)}
                    </span>
                  </div>

                  {incident.status !== 'resolved' && (
                    <button
                      onClick={() => handleResolve(incident.id)}
                      disabled={resolvingIds.has(incident.id)}
                      style={{
                        marginTop: '12px',
                        width: '100%',
                        padding: '10px',
                        background: resolvingIds.has(incident.id) 
                          ? 'linear-gradient(135deg, #9ca3af 0%, #6b7280 100%)'
                          : 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: resolvingIds.has(incident.id) ? 'not-allowed' : 'pointer',
                        fontSize: '13px',
                        fontWeight: 'bold',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        transition: 'all 0.2s'
                      }}
                      onMouseEnter={(e) => !resolvingIds.has(incident.id) && (e.target.style.transform = 'scale(1.02)')}
                      onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                    >
                      <span style={{ fontSize: '16px' }}>✅</span>
                      {resolvingIds.has(incident.id) ? 'Resolving...' : 'Mark as Resolved'}
                    </button>
                  )}

                  <div style={styles.timestamp}>
                    {new Date(incident.timestamp).toLocaleTimeString()}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
      
      {/* Allocation Reason Tooltip */}
      <AllocationReasonTooltip
        incidentId={selectedIncidentId}
        visible={showTooltip}
        onClose={() => setShowTooltip(false)}
      />
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: 'white',
    borderRadius: '0.75rem',
    border: '1px solid #e2e8f0',
    overflow: 'hidden',
    boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
  },
  header: {
    padding: '1rem 1.25rem',
    backgroundColor: '#f8fafc',
    borderBottom: '1px solid #e2e8f0',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: '1.0625rem',
    fontWeight: '700',
    color: '#0f172a',
    letterSpacing: '-0.025em',
  },
  count: {
    backgroundColor: '#3b82f6',
    color: 'white',
    padding: '0.375rem 0.875rem',
    borderRadius: '9999px',
    fontSize: '0.75rem',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  list: {
    overflowY: 'auto',
    padding: '1rem',
    maxHeight: '500px',
  },
  empty: {
    textAlign: 'center',
    padding: '3rem 1rem',
    color: '#94a3b8',
    fontSize: '0.9375rem',
  },
  card: {
    backgroundColor: 'white',
    border: '1px solid #e2e8f0',
    borderRadius: '0.75rem',
    marginBottom: '0.75rem',
    boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
    transition: 'all 0.2s',
    cursor: 'pointer',
    overflow: 'hidden',
  },
  cardHeader: {
    padding: '1rem 1.25rem',
    backgroundColor: '#f8fafc',
    borderBottom: '1px solid #e2e8f0',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  incidentType: {
    fontWeight: '700',
    color: '#0f172a',
    textTransform: 'capitalize',
    fontSize: '1rem',
    letterSpacing: '-0.0125em',
  },
  cardBody: {
    padding: '1.25rem',
  },
  row: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '0.5rem',
  },
  label: {
    fontSize: '0.875rem',
    color: '#6b7280',
    fontWeight: '500',
  },
  value: {
    fontSize: '0.875rem',
    color: '#111827',
  },
  badge: {
    padding: '0.25rem 0.5rem',
    borderRadius: '0.25rem',
    fontSize: '0.75rem',
    fontWeight: '600',
  },
  timestamp: {
    marginTop: '0.5rem',
    paddingTop: '0.5rem',
    borderTop: '1px solid #f3f4f6',
    fontSize: '0.75rem',
    color: '#9ca3af',
    textAlign: 'right',
  }
};

export default IncidentList;
