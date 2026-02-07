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
    padding: '1rem',
    backgroundColor: 'white',
    borderBottom: '2px solid #e5e7eb',
  },
  header: {
    marginBottom: '1rem',
  },
  title: {
    fontSize: '1rem',
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: '0.5rem',
  },
  summary: {
    display: 'flex',
    gap: '0.75rem',
    fontSize: '0.875rem',
  },
  available: {
    padding: '0.25rem 0.75rem',
    backgroundColor: '#d1fae5',
    color: '#065f46',
    borderRadius: '0.25rem',
    fontWeight: '600',
  },
  deployed: {
    padding: '0.25rem 0.75rem',
    backgroundColor: '#fee2e2',
    color: '#991b1b',
    borderRadius: '0.25rem',
    fontWeight: '600',
  },
  typeGroup: {
    marginBottom: '1rem',
  },
  typeHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.5rem',
    backgroundColor: '#f3f4f6',
    borderRadius: '0.25rem',
    marginBottom: '0.5rem',
  },
  typeIcon: {
    fontSize: '1.25rem',
  },
  typeName: {
    fontSize: '0.875rem',
    fontWeight: 'bold',
    color: '#374151',
  },
  typeCount: {
    fontSize: '0.75rem',
    color: '#6b7280',
  },
  resourceList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    maxHeight: '300px',
    overflowY: 'auto',
    paddingRight: '0.5rem',
  },
  resourceCard: {
    backgroundColor: '#f9fafb',
    border: '1px solid #e5e7eb',
    borderRadius: '0.375rem',
    padding: '0.75rem',
    transition: 'all 0.2s',
  },
  resourceHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '0.5rem',
  },
  resourceId: {
    fontSize: '0.875rem',
    fontWeight: 'bold',
    color: '#111827',
  },
  statusBadge: {
    padding: '0.25rem 0.5rem',
    borderRadius: '0.25rem',
    fontSize: '0.625rem',
    fontWeight: 'bold',
  },
  resourceInfo: {
    fontSize: '0.75rem',
  },
  infoRow: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '0.25rem',
  },
  infoLabel: {
    color: '#6b7280',
  },
  infoValue: {
    color: '#374151',
    fontFamily: 'monospace',
  },
  deployedBanner: {
    marginTop: '0.5rem',
    padding: '0.375rem',
    backgroundColor: '#fef3c7',
    color: '#92400e',
    borderRadius: '0.25rem',
    textAlign: 'center',
    fontSize: '0.75rem',
    fontWeight: '600',
  }
};

export default ResourcePanel;
