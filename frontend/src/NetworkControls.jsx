import React from 'react';

/**
 * NetworkControls Component
 * Simulates 5G network conditions: good, degraded, offline
 */
function NetworkControls({ currentMode, onModeChange }) {
  const modes = [
    {
      value: 'good',
      label: 'Good Network',
      color: '#10b981',
      icon: '📶',
      description: 'Normal 5G operation'
    },
    {
      value: 'degraded',
      label: 'Degraded',
      color: '#f59e0b',
      icon: '📉',
      description: '2s delay simulation'
    },
    {
      value: 'offline',
      label: 'Offline',
      color: '#ef4444',
      icon: '📴',
      description: 'Network unavailable'
    }
  ];

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h3 style={styles.title}>Network Simulation</h3>
        <span style={styles.subtitle}>Test 5G degradation scenarios</span>
      </div>

      <div style={styles.buttonGroup}>
        {modes.map((mode) => {
          const isActive = currentMode === mode.value;
          
          return (
            <button
              key={mode.value}
              onClick={() => onModeChange(mode.value)}
              style={{
                ...styles.button,
                backgroundColor: isActive ? mode.color : 'white',
                color: isActive ? 'white' : '#374151',
                borderColor: mode.color,
              }}
            >
              <span style={styles.icon}>{mode.icon}</span>
              <div style={styles.buttonContent}>
                <span style={styles.buttonLabel}>{mode.label}</span>
                <span style={{
                  ...styles.buttonDescription,
                  color: isActive ? 'rgba(255,255,255,0.9)' : '#9ca3af'
                }}>
                  {mode.description}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <div style={styles.info}>
        <div style={styles.infoItem}>
          <span style={styles.infoLabel}>Current Mode:</span>
          <span style={{
            ...styles.infoBadge,
            backgroundColor: modes.find(m => m.value === currentMode)?.color || '#6b7280'
          }}>
            {currentMode.toUpperCase()}
          </span>
        </div>

        <div style={styles.legend}>
          <p style={styles.legendTitle}>Effects:</p>
          <ul style={styles.legendList}>
            <li><strong>Good:</strong> Instant updates</li>
            <li><strong>Degraded:</strong> 2s broadcast delay</li>
            <li><strong>Offline:</strong> Reports queued until restored</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    padding: '1rem',
    borderBottom: '2px solid #e5e7eb',
    backgroundColor: '#f9fafb',
  },
  header: {
    marginBottom: '1rem',
  },
  title: {
    fontSize: '1rem',
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: '0.25rem',
  },
  subtitle: {
    fontSize: '0.75rem',
    color: '#6b7280',
  },
  buttonGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    marginBottom: '1rem',
  },
  button: {
    display: 'flex',
    alignItems: 'center',
    padding: '0.75rem',
    border: '2px solid',
    borderRadius: '0.5rem',
    cursor: 'pointer',
    transition: 'all 0.2s',
    fontWeight: '500',
    fontSize: '0.875rem',
  },
  icon: {
    fontSize: '1.5rem',
    marginRight: '0.75rem',
  },
  buttonContent: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    flex: 1,
  },
  buttonLabel: {
    fontWeight: 'bold',
    marginBottom: '0.125rem',
  },
  buttonDescription: {
    fontSize: '0.75rem',
  },
  info: {
    backgroundColor: 'white',
    borderRadius: '0.5rem',
    padding: '0.75rem',
    border: '1px solid #e5e7eb',
  },
  infoItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '0.75rem',
  },
  infoLabel: {
    fontSize: '0.875rem',
    color: '#6b7280',
    fontWeight: '500',
  },
  infoBadge: {
    padding: '0.25rem 0.75rem',
    borderRadius: '0.25rem',
    color: 'white',
    fontSize: '0.75rem',
    fontWeight: 'bold',
  },
  legend: {
    paddingTop: '0.75rem',
    borderTop: '1px solid #f3f4f6',
  },
  legendTitle: {
    fontSize: '0.75rem',
    fontWeight: 'bold',
    color: '#374151',
    marginBottom: '0.5rem',
  },
  legendList: {
    fontSize: '0.75rem',
    color: '#6b7280',
    marginLeft: '1.25rem',
    lineHeight: '1.6',
  }
};

export default NetworkControls;
