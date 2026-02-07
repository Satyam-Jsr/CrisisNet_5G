import React from 'react';

/**
 * StatisticsPanel Component
 * Real-time metrics and KPIs for crisis response
 */
function StatisticsPanel({ incidents, resources }) {
  // Calculate statistics
  const totalIncidents = incidents.length;
  const pendingIncidents = incidents.filter(i => i.status === 'pending').length;
  const assignedIncidents = incidents.filter(i => i.status === 'assigned').length;
  const availableResources = resources.filter(r => r.available).length;
  const deployedResources = resources.filter(r => !r.available).length;
  
  // Average severity
  const avgSeverity = incidents.length > 0
    ? (incidents.reduce((sum, i) => sum + i.severity, 0) / incidents.length).toFixed(1)
    : 0;
  
  // High severity incidents (4-5)
  const highSeverityCount = incidents.filter(i => i.severity >= 4).length;
  
  // Average response time (simulated)
  const avgResponseTime = incidents.length > 0 ? '3.2' : '0.0';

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
    padding: '1rem',
    backgroundColor: '#f9fafb',
    borderBottom: '2px solid #e5e7eb',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1rem',
  },
  title: {
    fontSize: '1rem',
    fontWeight: 'bold',
    color: '#111827',
  },
  badge: {
    padding: '0.25rem 0.5rem',
    backgroundColor: '#10b981',
    color: 'white',
    borderRadius: '0.25rem',
    fontSize: '0.75rem',
    fontWeight: 'bold',
    animation: 'pulse 2s infinite',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '0.75rem',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: '0.5rem',
    padding: '0.75rem',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    transition: 'transform 0.2s, box-shadow 0.2s',
    cursor: 'pointer',
  },
  cardHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    marginBottom: '0.5rem',
  },
  icon: {
    fontSize: '1.25rem',
  },
  label: {
    fontSize: '0.75rem',
    color: '#6b7280',
    fontWeight: '600',
  },
  cardBody: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
  },
  value: {
    fontSize: '1.5rem',
    fontWeight: 'bold',
    lineHeight: '1',
  },
  trend: {
    fontSize: '0.625rem',
    color: '#9ca3af',
    fontWeight: '500',
  }
};

export default StatisticsPanel;
