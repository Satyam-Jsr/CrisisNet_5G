import React, { useState, useEffect } from 'react';

// Use dynamic backend URL - matches protocol (http/https)
const BACKEND_URL = window.location.hostname === 'localhost' 
  ? `${window.location.protocol}//localhost:8000` 
  : `${window.location.protocol}//${window.location.hostname}:8000`;

/**
 * Reporter Component - Mobile-Friendly Incident Reporter
 * Allows field responders to report incidents
 * Includes offline buffering and retry logic
 */
// Incident types with icons and color coding
const INCIDENT_TYPES = [
  { id: 'fire', label: 'Fire', icon: '🔥', color: '#dc2626', bgColor: '#fee2e2' },
  { id: 'medical', label: 'Medical Emergency', icon: '🏥', color: '#ef4444', bgColor: '#fecaca' },
  { id: 'accident', label: 'Vehicle Accident', icon: '🚗', color: '#f97316', bgColor: '#fed7aa' },
  { id: 'flood', label: 'Flood/Water', icon: '🌊', color: '#06b6d4', bgColor: '#cffafe' },
  { id: 'earthquake', label: 'Earthquake', icon: '🏚️', color: '#8b5cf6', bgColor: '#ede9fe' },
  { id: 'crime', label: 'Crime/Security', icon: '🚨', color: '#dc2626', bgColor: '#fee2e2' },
  { id: 'collapse', label: 'Building Collapse', icon: '🏢', color: '#6b7280', bgColor: '#e5e7eb' },
  { id: 'gas', label: 'Gas Leak', icon: '💨', color: '#eab308', bgColor: '#fef3c7' },
  { id: 'power', label: 'Power Outage', icon: '⚡', color: '#f59e0b', bgColor: '#ffedd5' },
  { id: 'evacuation', label: 'Evacuation Needed', icon: '🚶', color: '#ef4444', bgColor: '#fecaca' },
  { id: 'chemical', label: 'Chemical Spill', icon: '☣️', color: '#84cc16', bgColor: '#ecfccb' },
  { id: 'violence', label: 'Violence/Riot', icon: '⚠️', color: '#dc2626', bgColor: '#fee2e2' },
  { id: 'missing', label: 'Missing Person', icon: '🔍', color: '#3b82f6', bgColor: '#dbeafe' },
  { id: 'other', label: 'Other Emergency', icon: '📢', color: '#6b7280', bgColor: '#f3f4f6' },
];

const SEVERITY_LEVELS = [
  { value: 1, label: 'Minor', color: '#10b981' },
  { value: 2, label: 'Low', color: '#3b82f6' },
  { value: 3, label: 'Moderate', color: '#f59e0b' },
  { value: 4, label: 'Serious', color: '#f97316' },
  { value: 5, label: 'Critical', color: '#dc2626' },
];

function Reporter() {
  const [formData, setFormData] = useState({
    type: 'fire',
    severity: 3,
    latitude: '',
    longitude: '',
  });
  
  const [location, setLocation] = useState(null);
  const [gettingLocation, setGettingLocation] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(null);
  const [offlineQueue, setOfflineQueue] = useState([]);
  const [showLocationPrompt, setShowLocationPrompt] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  // Monitor online/offline status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Load offline queue from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('crisisnet_offline_queue');
    if (stored) {
      setOfflineQueue(JSON.parse(stored));
    }
    
    // Try to sync queued items every 5 seconds
    const interval = setInterval(syncOfflineQueue, 5000);
    
    // Show location prompt on mobile only after 3 seconds
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    if (isMobile && !location) {
      setTimeout(() => setShowLocationPrompt(true), 3000);
    }
    
    return () => clearInterval(interval);
  }, []);

  // Get current location
  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      showMessage('Geolocation not supported. Use test location or manual entry.', 'error');
      return;
    }

    setGettingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const loc = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };
        setLocation(loc);
        setFormData(prev => ({
          ...prev,
          latitude: loc.latitude.toFixed(6),
          longitude: loc.longitude.toFixed(6),
        }));
        setGettingLocation(false);
        showMessage('✅ Location acquired!', 'success');
      },
      (error) => {
        setGettingLocation(false);
        let errorMsg = '';
        switch(error.code) {
          case error.PERMISSION_DENIED:
            errorMsg = '🔒 Location permission denied. Click "Allow" if prompted, or use Test Location below.';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMsg = '📍 Location unavailable. Use Test Location button below.';
            break;
          case error.TIMEOUT:
            errorMsg = '⏱️ Request timeout. Try again or use Test Location.';
            break;
          default:
            errorMsg = '⚠️ Could not get location. Use Test Location button below.';
        }
        showMessage(errorMsg, 'warning');
        console.error('Geolocation error:', error);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  };

  // Use test location (Chennai, VIT area)
  const useTestLocation = () => {
    const testLoc = {
      latitude: 13.0827,
      longitude: 80.2707
    };
    setLocation(testLoc);
    setFormData(prev => ({
      ...prev,
      latitude: testLoc.latitude.toFixed(6),
      longitude: testLoc.longitude.toFixed(6),
    }));
    setShowLocationPrompt(false);
    showMessage('📍 Using Chennai test location', 'success');
  };

  // Show message
  const showMessage = (text, type) => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 3000);
  };

  // Submit incident
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.latitude || !formData.longitude) {
      showMessage('Please get your location first', 'error');
      return;
    }

    setSubmitting(true);

    const incident = {
      type: formData.type,
      severity: parseInt(formData.severity),
      latitude: parseFloat(formData.latitude),
      longitude: parseFloat(formData.longitude),
    };

    try {
      const response = await fetch(`${BACKEND_URL}/report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(incident),
      });

      if (response.ok) {
        const result = await response.json();
        const incidentType = INCIDENT_TYPES.find(t => t.id === formData.type);
        showMessage(`✅ ${incidentType.icon} ${incidentType.label} reported! ID: ${result.incident.id}`, 'success');
        
        // Reset form
        setFormData({
          type: 'fire',
          severity: 3,
          latitude: '',
          longitude: '',
        });
        setLocation(null);
      } else {
        throw new Error('Server error');
      }
    } catch (error) {
      // Network error - store in offline queue
      console.error('Failed to submit, storing offline:', error);
      const newQueue = [...offlineQueue, { ...incident, timestamp: new Date().toISOString() }];
      setOfflineQueue(newQueue);
      localStorage.setItem('crisisnet_offline_queue', JSON.stringify(newQueue));
      showMessage('Network error - report queued for retry', 'warning');
    } finally {
      setSubmitting(false);
    }
  };

  // Sync offline queue
  const syncOfflineQueue = async () => {
    const stored = localStorage.getItem('crisisnet_offline_queue');
    if (!stored) return;

    const queue = JSON.parse(stored);
    if (queue.length === 0) return;

    console.log('Attempting to sync', queue.length, 'queued reports...');

    const remaining = [];
    for (const incident of queue) {
      try {
        const response = await fetch(`${BACKEND_URL}/report`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(incident),
        });

        if (!response.ok) {
          remaining.push(incident);
        }
      } catch (error) {
        remaining.push(incident);
      }
    }

    if (remaining.length < queue.length) {
      console.log('Successfully synced', queue.length - remaining.length, 'reports');
      localStorage.setItem('crisisnet_offline_queue', JSON.stringify(remaining));
      setOfflineQueue(remaining);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={{display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem'}}>
          <div style={{
            ...styles.statusBadge,
            backgroundColor: isOnline ? '#10b981' : '#ef4444',
          }}>
            {isOnline ? '🟢 Online' : '🔴 Offline'}
          </div>
        </div>
        <h1 style={styles.title}>📱 Field Reporter</h1>
        <p style={styles.subtitle}>CrisisNet 5G Mobile Interface</p>
      </div>

      {message && (
        <div style={{
          ...styles.message,
          backgroundColor: message.type === 'error' ? '#fecaca' : 
                          message.type === 'warning' ? '#fed7aa' : '#d1fae5',
          color: message.type === 'error' ? '#991b1b' : 
                 message.type === 'warning' ? '#9a3412' : '#065f46'
        }}>
          {message.text}
        </div>
      )}
      
      {/* Mobile location prompt modal */}
      {showLocationPrompt && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <h3 style={{marginTop: 0, color: '#1f2937'}}>📍 Choose Location Method</h3>
            <p style={{color: '#6b7280', lineHeight: '1.6', fontSize: '14px'}}>
              Mobile browsers block GPS on non-HTTPS sites.
            </p>
            <div style={{display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '20px'}}>
              <button onClick={useTestLocation} style={{...styles.modalButton, backgroundColor: '#10b981'}}>
                🗺️ Use Test Location (Instant)
              </button>
              <button onClick={() => setShowLocationPrompt(false)} style={{...styles.modalButton, backgroundColor: '#9ca3af'}}>
                ✏️ Enter Coordinates Manually
              </button>
            </div>
          </div>
        </div>
      )}

      {offlineQueue.length > 0 && (
        <div style={styles.queueAlert}>
          <div style={{fontSize: '1.5rem', marginBottom: '0.5rem'}}>⏳</div>
          <div>
            <strong>{offlineQueue.length}</strong> report(s) queued for retry
          </div>
          <div style={{fontSize: '0.75rem', marginTop: '0.5rem', opacity: 0.8}}>
            Automatically retrying every 5 seconds...
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} style={styles.form}>
        <div style={styles.formGroup}>
          <label style={styles.label}>Incident Type</label>
          <div style={styles.incidentGrid}>
            {INCIDENT_TYPES.map(type => (
              <div
                key={type.id}
                onClick={() => setFormData({ ...formData, type: type.id })}
                style={{
                  ...styles.incidentCard,
                  backgroundColor: formData.type === type.id ? type.bgColor : '#f9fafb',
                  borderColor: formData.type === type.id ? type.color : '#e5e7eb',
                  borderWidth: formData.type === type.id ? '3px' : '2px',
                  boxShadow: formData.type === type.id ? `0 4px 12px ${type.color}40` : '0 2px 4px rgba(0,0,0,0.05)',
                }}
              >
                <div style={{fontSize: '2rem', marginBottom: '0.25rem'}}>{type.icon}</div>
                <div style={{
                  ...styles.cardLabel,
                  color: formData.type === type.id ? type.color : '#374151',
                  fontWeight: formData.type === type.id ? '700' : '600',
                }}>
                  {type.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>
            Severity: <span style={{color: SEVERITY_LEVELS[formData.severity - 1].color, fontWeight: 'bold'}}>
              {SEVERITY_LEVELS[formData.severity - 1].label}
            </span>
          </label>
          <div style={styles.severityGrid}>
            {SEVERITY_LEVELS.map(level => (
              <div
                key={level.value}
                onClick={() => setFormData({ ...formData, severity: level.value })}
                style={{
                  ...styles.severityCard,
                  backgroundColor: formData.severity === level.value ? level.color : '#f9fafb',
                  borderColor: formData.severity === level.value ? level.color : '#e5e7eb',
                  color: formData.severity === level.value ? 'white' : '#374151',
                  borderWidth: formData.severity === level.value ? '3px' : '2px',
                  fontWeight: formData.severity === level.value ? '700' : '600',
                }}
              >
                {level.label}
              </div>
            ))}
          </div>
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Location</label>
          
          {/* Quick access to test location with emphasis */}
          <div style={{...styles.recommendedBox, backgroundColor: '#dbeafe', color: '#1e40af', border: '2px solid #3b82f6'}}>
            <strong>💡 Tip:</strong> Try <strong>Get GPS</strong> first (works on desktop). Use <strong>Test Location</strong> if blocked.
          </div>
          
          <div style={styles.buttonRow}>
            <button
              type="button"
              onClick={getCurrentLocation}
              disabled={gettingLocation}
              style={{...styles.locationButton, flex: 1}}
            >
              {gettingLocation ? '📍 Getting...' : '📍 Get GPS'}
            </button>
            <button
              type="button"
              onClick={useTestLocation}
              style={{...styles.testLocationButton, flex: 1}}
            >
              🗺️ Test Location
            </button>
          </div>
          
          {/* Help info - shown when no location yet */}
          {!location && (
            <div style={styles.helpBox}>
              <div style={{fontSize: '13px', marginBottom: '8px'}}>
                <strong>📍 How to Set Location:</strong>
              </div>
              <div style={{fontSize: '12px', lineHeight: '1.6'}}>
                <p style={{margin: '4px 0'}}>
                  <strong>✅ Desktop (Edge/Chrome):</strong> Click "Get GPS" → Allow when prompted
                </p>
                <p style={{margin: '4px 0'}}>
                  <strong>📱 Mobile:</strong> Click "Test Location" for instant access
                </p>
                <p style={{margin: '8px 0 4px 0', fontSize: '11px', color: '#6b7280', fontStyle: 'italic'}}>
                  (Mobile browsers require HTTPS for GPS)
                </p>
              </div>
            </div>
          )}
          
          {location && (
            <div style={styles.coordinates}>
              <p>✅ Lat: {location.latitude.toFixed(6)}</p>
              <p>✅ Lng: {location.longitude.toFixed(6)}</p>
              <p style={{fontSize: '12px', color: '#6b7280', marginTop: '4px'}}>
                📍 Chennai area {location.latitude === 13.0827 ? '(Test)' : '(GPS)'}
              </p>
            </div>
          )}

          <div style={styles.manualInput}>
            <input
              type="number"
              step="0.000001"
              placeholder="Latitude"
              value={formData.latitude}
              onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
              style={styles.input}
            />
            <input
              type="number"
              step="0.000001"
              placeholder="Longitude"
              value={formData.longitude}
              onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
              style={styles.input}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting || !formData.latitude || !formData.longitude}
          style={{
            ...styles.submitButton,
            opacity: (submitting || !formData.latitude || !formData.longitude) ? 0.5 : 1,
            cursor: (submitting || !formData.latitude || !formData.longitude) ? 'not-allowed' : 'pointer',
          }}
        >
          {submitting ? '⏳ Submitting...' : `🚨 Report ${INCIDENT_TYPES.find(t => t.id === formData.type)?.icon} Incident`}
        </button>
      </form>

      <div style={styles.footer}>
        <div style={styles.footerCard}>
          <div style={{fontSize: '1.5rem', marginBottom: '0.5rem'}}>✅</div>
          <p style={{fontWeight: '600', fontSize: '0.875rem', color: '#374151'}}>
            Real-time Crisis Reporting
          </p>
          <p style={{fontSize: '0.75rem', marginTop: '0.5rem'}}>
            Reports are instantly transmitted to the command center for AI-powered resource allocation
          </p>
        </div>
        <div style={styles.footerCard}>
          <div style={{fontSize: '1.5rem', marginBottom: '0.5rem'}}>🔄</div>
          <p style={{fontWeight: '600', fontSize: '0.875rem', color: '#374151'}}>
            Offline Support
          </p>
          <p style={{fontSize: '0.75rem', marginTop: '0.5rem'}}>
            Reports are queued when offline and automatically synchronized when connection is restored
          </p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#f3f4f6',
    padding: '1rem',
    overflowY: 'auto',
    WebkitOverflowScrolling: 'touch', // Smooth scrolling on iOS
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  header: {
    background: 'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)',
    color: 'white',
    padding: '2rem',
    borderRadius: '1rem',
    marginBottom: '1rem',
    textAlign: 'center',
    boxShadow: '0 10px 25px rgba(220, 38, 38, 0.3)',
  },
  statusBadge: {
    display: 'inline-block',
    padding: '0.5rem 1rem',
    borderRadius: '9999px',
    fontSize: '0.75rem',
    fontWeight: '700',
    color: 'white',
    boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
  },
  title: {
    fontSize: '2rem',
    fontWeight: 'bold',
    marginBottom: '0.5rem',
    textShadow: '0 2px 4px rgba(0,0,0,0.2)',
  },
  subtitle: {
    fontSize: '1rem',
    color: '#fecaca',
    fontWeight: '500',
  },
  message: {
    padding: '1rem',
    borderRadius: '0.75rem',
    marginBottom: '1rem',
    fontWeight: '600',
    textAlign: 'center',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
  },
  queueAlert: {
    backgroundColor: '#fef3c7',
    color: '#92400e',
    padding: '1rem',
    borderRadius: '0.75rem',
    marginBottom: '1rem',
    textAlign: 'center',
    fontWeight: '600',
    boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
  },
  form: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '1rem',
    boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
    border: '1px solid #e5e7eb',
  },
  formGroup: {
    marginBottom: '2rem',
  },
  label: {
    display: 'block',
    fontSize: '1rem',
    fontWeight: '700',
    color: '#111827',
    marginBottom: '0.75rem',
  },
  incidentGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '0.875rem',
  },
  incidentCard: {
    padding: '1rem',
    borderRadius: '0.75rem',
    border: '2px solid #e5e7eb',
    textAlign: 'center',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    userSelect: 'none',
    boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
  },
  cardLabel: {
    fontSize: '0.75rem',
    fontWeight: '600',
    lineHeight: '1.2',
  },
  severityGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(5, 1fr)',
    gap: '0.5rem',
  },
  severityCard: {
    padding: '0.75rem 0.25rem',
    borderRadius: '0.5rem',
    border: '2px solid #e5e7eb',
    textAlign: 'center',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    fontSize: '0.7rem',
    fontWeight: '600',
    userSelect: 'none',
  },
  select: {
    width: '100%',
    padding: '0.75rem',
    border: '1px solid #d1d5db',
    borderRadius: '0.5rem',
    fontSize: '1rem',
    backgroundColor: 'white',
  },
  slider: {
    width: '100%',
    height: '0.5rem',
  },
  severityLabels: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.75rem',
    color: '#6b7280',
    marginTop: '0.25rem',
  },
  buttonRow: {
    display: 'flex',
    gap: '8px',
    marginBottom: '12px',
  },
  locationButton: {
    padding: '0.875rem',
    backgroundColor: '#3b82f6',
    color: 'white',
    border: 'none',
    borderRadius: '0.75rem',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    boxShadow: '0 4px 6px rgba(59, 130, 246, 0.3)',
  },
  testLocationButton: {
    padding: '0.875rem',
    backgroundColor: '#10b981',
    color: 'white',
    border: 'none',
    borderRadius: '0.75rem',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    boxShadow: '0 4px 6px rgba(16, 185, 129, 0.3)',
  },
  recommendedBox: {
    backgroundColor: '#d1fae5',
    color: '#065f46',
    padding: '0.875rem',
    borderRadius: '0.75rem',
    fontSize: '0.875rem',
    marginBottom: '0.75rem',
    textAlign: 'center',
    border: '2px solid #10b981',
  },
  helpBox: {
    backgroundColor: '#fef3c7',
    color: '#78350f',
    padding: '1rem',
    borderRadius: '0.75rem',
    fontSize: '0.875rem',
    marginTop: '0.75rem',
    border: '1px solid #fbbf24',
  },
  coordinates: {
    marginTop: '0.75rem',
    padding: '1rem',
    backgroundColor: '#f0fdf4',
    borderRadius: '0.75rem',
    fontSize: '0.875rem',
    color: '#14532d',
    border: '2px solid #86efac',
    fontWeight: '600',
  },
  manualInput: {
    marginTop: '0.75rem',
    display: 'flex',
    gap: '0.5rem',
  },
  input: {
    flex: 1,
    padding: '0.75rem',
    border: '2px solid #d1d5db',
    borderRadius: '0.5rem',
    fontSize: '0.875rem',
  },
  submitButton: {
    width: '100%',
    padding: '1.25rem',
    backgroundColor: '#dc2626',
    color: 'white',
    border: 'none',
    borderRadius: '0.75rem',
    fontSize: '1.125rem',
    fontWeight: 'bold',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    boxShadow: '0 10px 20px rgba(220, 38, 38, 0.3)',
  },
  footer: {
    marginTop: '1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  footerCard: {
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '0.75rem',
    textAlign: 'center',
    boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
    border: '1px solid #e5e7eb',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modalContent: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '1rem',
    maxWidth: '400px',
    width: '90%',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
  },
  modalButton: {
    padding: '0.875rem',
    color: 'white',
    border: 'none',
    borderRadius: '0.75rem',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
    width: '100%',
    transition: 'all 0.2s ease',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
  }
};

export default Reporter;
