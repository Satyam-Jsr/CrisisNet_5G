import React, { useState } from 'react';
import { AllocationReasonTooltip } from './IntelligenceComponents';

/**
 * IncidentList Component
 * Displays all reported incidents with assignment details
 */
function IncidentList({ incidents, resources }) {
  const [selectedIncidentId, setSelectedIncidentId] = useState(null);
  const [showTooltip, setShowTooltip] = useState(false);
  
  const getResourceById = (id) => {
    return resources.find(r => r.id === id);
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
        <span style={styles.count}>{incidents.length}</span>
      </div>

      <div style={styles.list}>
        {incidents.length === 0 ? (
          <div style={styles.empty}>
            <p>No incidents reported yet</p>
            <p style={{ fontSize: '0.875rem', color: '#9ca3af', marginTop: '0.5rem' }}>
              Incidents will appear here in real-time
            </p>
          </div>
        ) : (
          incidents.slice().reverse().map((incident) => {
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
    borderTop: '2px solid #e5e7eb',
    minHeight: '300px',
  },
  header: {
    padding: '1rem',
    borderBottom: '2px solid #e5e7eb',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    background: 'linear-gradient(to right, #f9fafb, white)',
  },
  title: {
    fontSize: '1.125rem',
    fontWeight: 'bold',
    color: '#111827',
  },
  count: {
    backgroundColor: '#3b82f6',
    color: 'white',
    padding: '0.25rem 0.75rem',
    borderRadius: '9999px',
    fontSize: '0.875rem',
    fontWeight: 'bold',
  },
  list: {
    overflowY: 'auto',
    padding: '1rem',
    maxHeight: '400px',
  },
  empty: {
    textAlign: 'center',
    padding: '3rem 1rem',
    color: '#6b7280',
  },
  card: {
    backgroundColor: 'white',
    border: '1px solid #e5e7eb',
    borderRadius: '0.5rem',
    marginBottom: '0.75rem',
    boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
    transition: 'box-shadow 0.2s',
    cursor: 'pointer',
  },
  cardHeader: {
    padding: '0.75rem 1rem',
    backgroundColor: '#f9fafb',
    borderBottom: '1px solid #e5e7eb',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  incidentType: {
    fontWeight: 'bold',
    color: '#111827',
    textTransform: 'capitalize',
    fontSize: '1rem',
  },
  cardBody: {
    padding: '1rem',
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
