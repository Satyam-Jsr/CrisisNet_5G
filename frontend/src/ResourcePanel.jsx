import React from 'react';

/**
 * ResourcePanel Component
 * Displays detailed resource management and availability
 */
function ResourcePanel({ resources }) {
  const getResourceIcon = (type) => {
    switch (type) {
      case 'ambulance': return '🚑';
      case 'fire_truck': return '🚒';
      case 'police': return '🚓';
      default: return '🚗';
    }
  };

  const getStatusStyle = (available) => {
    return available
      ? { backgroundColor: '#d1fae5', color: '#065f46', border: '2px solid #10b981' }
      : { backgroundColor: '#fee2e2', color: '#991b1b', border: '2px solid #ef4444' };
  };

  // Group by type
  const groupedResources = resources.reduce((acc, resource) => {
    const type = resource.type;
    if (!acc[type]) acc[type] = [];
    acc[type].push(resource);
    return acc;
  }, {});

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h3 style={styles.title}>🚑 Resource Management</h3>
        <div style={styles.summary}>
          <span style={styles.available}>
            {resources.filter(r => r.available).length} Available
          </span>
          <span style={styles.deployed}>
            {resources.filter(r => !r.available).length} Deployed
          </span>
        </div>
      </div>

      {Object.entries(groupedResources).map(([type, items]) => (
        <div key={type} style={styles.typeGroup}>
          <div style={styles.typeHeader}>
            <span style={styles.typeIcon}>{getResourceIcon(type)}</span>
            <span style={styles.typeName}>
              {type.replace('_', ' ').toUpperCase()}
            </span>
            <span style={styles.typeCount}>({items.length})</span>
          </div>

          <div style={styles.resourceList}>
            {items.map((resource) => (
              <div key={resource.id} style={styles.resourceCard}>
                <div style={styles.resourceHeader}>
                  <span style={styles.resourceId}>{resource.id}</span>
                  <span style={{
                    ...styles.statusBadge,
                    ...getStatusStyle(resource.available)
                  }}>
                    {resource.available ? '● READY' : '● DEPLOYED'}
                  </span>
                </div>
                <div style={styles.resourceInfo}>
                  <div style={styles.infoRow}>
                    <span style={styles.infoLabel}>Location:</span>
                    <span style={styles.infoValue}>
                      {resource.latitude.toFixed(4)}, {resource.longitude.toFixed(4)}
                    </span>
                  </div>
                  {!resource.available && (
                    <div style={styles.deployedBanner}>
                      <span>⚡ Active Response</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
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
    marginBottom: '0.75rem',
    letterSpacing: '-0.025em',
  },
  summary: {
    display: 'flex',
    gap: '0.75rem',
    fontSize: '0.875rem',
  },
  available: {
    padding: '0.375rem 0.875rem',
    backgroundColor: '#d1fae5',
    color: '#065f46',
    borderRadius: '9999px',
    fontWeight: '700',
    fontSize: '0.8125rem',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  deployed: {
    padding: '0.375rem 0.875rem',
    backgroundColor: '#fee2e2',
    color: '#991b1b',
    borderRadius: '9999px',
    fontWeight: '700',
    fontSize: '0.8125rem',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  typeGroup: {
    marginBottom: '1.25rem',
  },
  typeHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.625rem',
    padding: '0.75rem 1.25rem',
    backgroundColor: '#f8fafc',
    borderTop: '1px solid #e2e8f0',
    borderBottom: '1px solid #e2e8f0',
  },
  typeIcon: {
    fontSize: '1.5rem',
  },
  typeName: {
    fontSize: '0.9375rem',
    fontWeight: '700',
    color: '#0f172a',
    letterSpacing: '-0.0125em',
  },
  typeCount: {
    fontSize: '0.8125rem',
    color: '#64748b',
    fontWeight: '600',
  },
  resourceList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
    maxHeight: '350px',
    overflowY: 'auto',
    padding: '1rem 1.25rem',
  },
  resourceCard: {
    backgroundColor: 'white',
    border: '1px solid #e2e8f0',
    borderRadius: '0.75rem',
    padding: '1rem',
    transition: 'all 0.2s',
    boxShadow: '0 2px 4px rgba(0,0,0,0.04)',
  },
  resourceHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '0.75rem',
  },
  resourceId: {
    fontSize: '0.9375rem',
    fontWeight: '700',
    color: '#0f172a',
    letterSpacing: '-0.0125em',
  },
  statusBadge: {
    padding: '0.375rem 0.75rem',
    borderRadius: '9999px',
    fontSize: '0.6875rem',
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  resourceInfo: {
    fontSize: '0.8125rem',
  },
  infoRow: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '0.375rem',
  },
  infoLabel: {
    color: '#64748b',
    fontWeight: '600',
  },
  infoValue: {
    color: '#0f172a',
    fontFamily: 'monospace',
    fontWeight: '600',
  },
  deployedBanner: {
    marginTop: '0.75rem',
    padding: '0.5rem',
    backgroundColor: '#fef3c7',
    color: '#92400e',
    borderRadius: '0.25rem',
    textAlign: 'center',
    fontSize: '0.75rem',
    fontWeight: '600',
  }
};

export default ResourcePanel;
