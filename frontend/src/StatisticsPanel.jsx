import React from 'react';

/**
 * StatisticsPanel Component
 * Real-time metrics and KPIs for crisis response
 */
function StatisticsPanel({ incidents, resources }) {
  // Filter out resolved incidents for active statistics
  const activeIncidents = incidents.filter(i => i.status !== 'resolved');
  
  // Calculate statistics
  const totalIncidents = activeIncidents.length;
  const pendingIncidents = activeIncidents.filter(i => i.status === 'pending').length;
  const assignedIncidents = activeIncidents.filter(i => i.status === 'assigned').length;
  const availableResources = resources.filter(r => r.available).length;
  const deployedResources = resources.filter(r => !r.available).length;
  
  // Average severity (of active incidents only)
  const avgSeverity = activeIncidents.length > 0
    ? (activeIncidents.reduce((sum, i) => sum + i.severity, 0) / activeIncidents.length).toFixed(1)
    : 0;
  
  // High severity incidents (4-5) - active only
  const highSeverityCount = activeIncidents.filter(i => i.severity >= 4).length;
  
  // Average response time (simulated)
  const avgResponseTime = activeIncidents.length > 0 ? '3.2' : '0.0';

  const stats = [
    {
      label: 'Total Incidents',
      value: totalIncidents,
      icon: '🚨',
      color: '#ef4444',
      trend: incidents.length > 0 ? '+' + incidents.length : '0'
    },
    {
      label: 'High Priority',
      value: highSeverityCount,
      icon: '⚠️',
      color: '#f97316',
      trend: highSeverityCount > 0 ? 'Critical' : 'None'
    },
    {
      label: 'Deployed Units',
      value: `${deployedResources}/${resources.length}`,
      icon: '🚑',
      color: '#3b82f6',
      trend: `${availableResources} available`
    },
    {
      label: 'Avg Response',
      value: avgResponseTime + 'min',
      icon: '⏱️',
      color: '#10b981',
      trend: 'Target: <5min'
    },
    {
      label: 'Pending',
      value: pendingIncidents,
      icon: '⏳',
      color: pendingIncidents > 0 ? '#f59e0b' : '#6b7280',
      trend: pendingIncidents > 0 ? 'Action needed' : 'All clear'
    },
    {
      label: 'Avg Severity',
      value: avgSeverity,
      icon: '📊',
      color: avgSeverity >= 4 ? '#dc2626' : avgSeverity >= 3 ? '#f59e0b' : '#10b981',
      trend: `Scale: 1-5`
    }
  ];

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h3 style={styles.title}>📊 Live Metrics</h3>
        <span style={styles.badge}>Real-time</span>
      </div>
      
      <div style={styles.grid}>
        {stats.map((stat, index) => (
          <div
            key={index}
            style={{
              ...styles.card,
              borderLeft: `4px solid ${stat.color}`
            }}
          >
            <div style={styles.cardHeader}>
              <span style={styles.icon}>{stat.icon}</span>
              <span style={styles.label}>{stat.label}</span>
            </div>
            <div style={styles.cardBody}>
              <div style={{
                ...styles.value,
                color: stat.color
              }}>
                {stat.value}
              </div>
              <div style={styles.trend}>{stat.trend}</div>
            </div>
          </div>
        ))}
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
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1rem 1.25rem',
    backgroundColor: '#f8fafc',
    borderBottom: '1px solid #e2e8f0',
  },
  title: {
    fontSize: '1.0625rem',
    fontWeight: '700',
    color: '#0f172a',
    letterSpacing: '-0.025em',
  },
  badge: {
    padding: '0.375rem 0.75rem',
    backgroundColor: '#10b981',
    color: 'white',
    borderRadius: '9999px',
    fontSize: '0.6875rem',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    animation: 'pulse 2s infinite',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '1px',
    backgroundColor: '#e2e8f0',
    padding: '1px',
  },
  card: {
    backgroundColor: 'white',
    padding: '1rem',
    transition: 'background-color 0.2s',
    cursor: 'default',
  },
  cardHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.625rem',
    marginBottom: '0.75rem',
  },
  icon: {
    fontSize: '1.5rem',
  },
  label: {
    fontSize: '0.8125rem',
    color: '#64748b',
    fontWeight: '600',
    letterSpacing: '0.0125em',
  },
  cardBody: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.375rem',
  },
  value: {
    fontSize: '1.875rem',
    fontWeight: '700',
    lineHeight: '1',
  },
  trend: {
    fontSize: '0.6875rem',
    color: '#94a3b8',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: '0.0125em',
  }
};

export default StatisticsPanel;
