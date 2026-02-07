import React, { useState, useEffect } from 'react';

/**
 * NotificationCenter Component
 * Shows real-time toast notifications for incidents and updates
 */
function NotificationCenter({ incidents }) {
  const [notifications, setNotifications] = useState([]);
  const [shownIncidents, setShownIncidents] = useState(new Set());

  useEffect(() => {
    if (incidents.length > 0) {
      const latestIncident = incidents[incidents.length - 1];
      
      // Check if we've already shown this incident
      if (shownIncidents.has(latestIncident.id)) {
        return;
      }
      
      // Mark as shown
      setShownIncidents(prev => new Set([...prev, latestIncident.id]));
      
      // Add notification
      const notification = {
        id: latestIncident.id,
        type: latestIncident.type,
        severity: latestIncident.severity,
        status: latestIncident.status,
        timestamp: Date.now()
      };

      setNotifications(prev => [...prev, notification]);

      // Play sound (optional)
      if (latestIncident.severity >= 4) {
        playAlertSound();
      }

      // Auto-remove after 5 seconds
      setTimeout(() => {
        setNotifications(prev => prev.filter(n => n.id !== notification.id));
      }, 5000);
    }
  }, [incidents]);

  const playAlertSound = () => {
    // Create a simple beep using Web Audio API
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.value = 800;
      oscillator.type = 'sine';
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
    } catch (e) {
      console.log('Audio not supported');
    }
  };

  const getSeverityColor = (severity) => {
    if (severity >= 4) return '#dc2626';
    if (severity >= 3) return '#f97316';
    return '#f59e0b';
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

  if (notifications.length === 0) return null;

  return (
    <div style={styles.container}>
      {notifications.map((notification) => (
        <div
          key={notification.id}
          style={{
            ...styles.notification,
            borderLeft: `4px solid ${getSeverityColor(notification.severity)}`,
            animation: 'slideIn 0.3s ease-out'
          }}
        >
          <div style={styles.icon}>{getIcon(notification.type)}</div>
          <div style={styles.content}>
            <div style={styles.header}>
              <span style={styles.title}>
                New {notification.type} incident
              </span>
              <span style={{
                ...styles.severityBadge,
                backgroundColor: getSeverityColor(notification.severity)
              }}>
                Level {notification.severity}
              </span>
            </div>
            <div style={styles.message}>
              {notification.status === 'assigned' 
                ? '✓ Resource assigned' 
                : '⏳ Awaiting assignment'}
            </div>
          </div>
          <button
            onClick={() => setNotifications(prev => prev.filter(n => n.id !== notification.id))}
            style={styles.closeButton}
          >
            ✕
          </button>
        </div>
      ))}
      <style>{`
        @keyframes slideIn {
          from {
            transform: translateX(400px);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}

const styles = {
  container: {
    position: 'fixed',
    top: '80px',
    right: '20px',
    zIndex: 1000,
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
    pointerEvents: 'none',
  },
  notification: {
    pointerEvents: 'all',
    backgroundColor: 'white',
    borderRadius: '0.5rem',
    boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
    padding: '1rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    minWidth: '320px',
    maxWidth: '400px',
  },
  icon: {
    fontSize: '2rem',
  },
  content: {
    flex: 1,
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '0.25rem',
  },
  title: {
    fontSize: '0.875rem',
    fontWeight: 'bold',
    color: '#111827',
    textTransform: 'capitalize',
  },
  severityBadge: {
    padding: '0.125rem 0.5rem',
    borderRadius: '0.25rem',
    color: 'white',
    fontSize: '0.625rem',
    fontWeight: 'bold',
  },
  message: {
    fontSize: '0.75rem',
    color: '#6b7280',
  },
  closeButton: {
    backgroundColor: 'transparent',
    border: 'none',
    color: '#9ca3af',
    fontSize: '1.25rem',
    cursor: 'pointer',
    padding: '0.25rem',
    lineHeight: '1',
  }
};

export default NotificationCenter;
