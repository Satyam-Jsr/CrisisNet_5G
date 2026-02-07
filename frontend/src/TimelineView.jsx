import React, { useState, useEffect } from 'react';

/**
 * TimelineView Component
 * Shows chronological incident timeline with animations
 */
function TimelineView({ incidents }) {
  const [sortedIncidents, setSortedIncidents] = useState([]);

  useEffect(() => {
    // Sort by timestamp, newest first
    const sorted = [...incidents].sort((a, b) => 
      new Date(b.timestamp) - new Date(a.timestamp)
    );
    setSortedIncidents(sorted.slice(0, 10)); // Show last 10
  }, [incidents]);

  const getTimeAgo = (timestamp) => {
    const seconds = Math.floor((new Date() - new Date(timestamp)) / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  };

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

  const getSeverityColor = (severity) => {
    if (severity >= 4) return '#dc2626';
    if (severity >= 3) return '#f97316';
    return '#f59e0b';
  };

  if (sortedIncidents.length === 0) {
    return (
      <div style={styles.container}>
        <div style={styles.header}>
          <h3 style={styles.title}>📅 Activity Timeline</h3>
        </div>
        <div style={styles.empty}>
          <p>No activity yet</p>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h3 style={styles.title}>📅 Activity Timeline</h3>
        <span style={styles.count}>{sortedIncidents.length} recent</span>
      </div>
      
      <div style={styles.timeline}>
        {sortedIncidents.map((incident, index) => (
          <div key={incident.id} style={styles.timelineItem}>
            <div style={styles.timelineDot}>
              <div style={{
                ...styles.dot,
                backgroundColor: getSeverityColor(incident.severity)
              }} />
              {index < sortedIncidents.length - 1 && <div style={styles.line} />}
            </div>
            
            <div style={styles.timelineContent}>
              <div style={styles.timelineCard}>
                <div style={styles.timelineHeader}>
                  <span style={styles.timelineIcon}>{getIcon(incident.type)}</span>
                  <span style={styles.timelineTitle}>
                    {incident.type.toUpperCase()}
                  </span>
                  <span style={styles.timelineTime}>
                    {getTimeAgo(incident.timestamp)}
                  </span>
                </div>
                <div style={styles.timelineBody}>
                  <span style={styles.timelineId}>ID: {incident.id}</span>
                  <span style={{
                    ...styles.timelineStatus,
                    color: incident.status === 'assigned' ? '#10b981' : '#f59e0b'
                  }}>
                    {incident.status === 'assigned' ? '✓ Assigned' : '⏳ Pending'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  container: {
    padding: '1rem',
    backgroundColor: 'white',
    borderTop: '2px solid #e5e7eb',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1rem',
    paddingBottom: '0.5rem',
    borderBottom: '2px solid #f3f4f6',
  },
  title: {
    fontSize: '1rem',
    fontWeight: 'bold',
    color: '#111827',
  },
  count: {
    fontSize: '0.75rem',
    color: '#6b7280',
    backgroundColor: '#f3f4f6',
    padding: '0.25rem 0.5rem',
    borderRadius: '0.25rem',
  },
  empty: {
    textAlign: 'center',
    padding: '2rem',
    color: '#9ca3af',
  },
  timeline: {
    position: 'relative',
    maxHeight: '300px',
    overflowY: 'auto',
    paddingRight: '0.5rem',
  },
  timelineItem: {
    display: 'flex',
    gap: '1rem',
    marginBottom: '0.75rem',
  },
  timelineDot: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  dot: {
    width: '12px',
    height: '12px',
    borderRadius: '50%',
    border: '2px solid white',
    boxShadow: '0 0 0 2px currentColor',
    zIndex: 1,
  },
  line: {
    width: '2px',
    flex: 1,
    backgroundColor: '#e5e7eb',
    marginTop: '4px',
  },
  timelineContent: {
    flex: 1,
    paddingBottom: '0.5rem',
  },
  timelineCard: {
    backgroundColor: '#f9fafb',
    border: '1px solid #e5e7eb',
    borderRadius: '0.375rem',
    padding: '0.75rem',
    transition: 'all 0.2s',
  },
  timelineHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    marginBottom: '0.5rem',
  },
  timelineIcon: {
    fontSize: '1.25rem',
  },
  timelineTitle: {
    fontSize: '0.875rem',
    fontWeight: 'bold',
    color: '#111827',
    flex: 1,
  },
  timelineTime: {
    fontSize: '0.75rem',
    color: '#9ca3af',
  },
  timelineBody: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '0.75rem',
  },
  timelineId: {
    color: '#6b7280',
    fontFamily: 'monospace',
  },
  timelineStatus: {
    fontWeight: '600',
  }
};

export default TimelineView;
