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
  },
  title: {
    fontSize: '1.0625rem',
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: '0.25rem',
    letterSpacing: '-0.025em',
  },
  subtitle: {
    fontSize: '0.8125rem',
    color: '#64748b',
    fontWeight: '500',
  },
  buttonGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
    padding: '1.25rem',
  },
  button: {
    display: 'flex',
    alignItems: 'center',
    padding: '1rem',
    border: '2px solid',
    borderRadius: '0.75rem',
    cursor: 'pointer',
    transition: 'all 0.2s',
    fontWeight: '600',
    fontSize: '0.875rem',
    boxShadow: '0 2px 4px rgba(0,0,0,0.04)',
  },
  icon: {
    fontSize: '1.75rem',
    marginRight: '1rem',
  },
  buttonContent: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    flex: 1,
  },
  buttonLabel: {
    fontWeight: '700',
    marginBottom: '0.25rem',
    fontSize: '0.9375rem',
  },
  buttonDescription: {
    fontSize: '0.8125rem',
  },
  info: {
    backgroundColor: '#f8fafc',
    padding: '1.25rem',
    borderTop: '1px solid #e2e8f0',
  },
  infoItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1rem',
  },
  infoLabel: {
    fontSize: '0.875rem',
    color: '#64748b',
    fontWeight: '600',
  },
  infoBadge: {
    padding: '0.375rem 0.875rem',
    borderRadius: '9999px',
    color: 'white',
    fontSize: '0.75rem',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  legend: {
    paddingTop: '1rem',
    borderTop: '1px solid #e2e8f0',
  },
  legendTitle: {
    fontSize: '0.8125rem',
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: '0.625rem',
  },
  legendList: {
    fontSize: '0.8125rem',
    color: '#64748b',
    marginLeft: '1.25rem',
    lineHeight: '1.75',
    fontWeight: '500',
  }
};

export default NetworkControls;
