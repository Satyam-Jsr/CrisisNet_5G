import React, { useState, useEffect } from 'react';

const BACKEND_URL = 'http://localhost:8000';

/**
 * Reporter Component - Mobile-Friendly Incident Reporter
 * Allows field responders to report incidents
 * Includes offline buffering and retry logic
 */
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

  // Load offline queue from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('crisisnet_offline_queue');
    if (stored) {
      setOfflineQueue(JSON.parse(stored));
    }
    
    // Try to sync queued items every 5 seconds
    const interval = setInterval(syncOfflineQueue, 5000);
    return () => clearInterval(interval);
  }, []);

  // Get current location
  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      showMessage('Geolocation not supported', 'error');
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
        showMessage('Location acquired', 'success');
      },
      (error) => {
        setGettingLocation(false);
        showMessage('Failed to get location', 'error');
        console.error(error);
      }
    );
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
        showMessage(`Incident reported! ID: ${result.incident.id}`, 'success');
        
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

      {offlineQueue.length > 0 && (
        <div style={styles.queueAlert}>
          <strong>⏳ {offlineQueue.length}</strong> report(s) queued for retry
        </div>
      )}

      <form onSubmit={handleSubmit} style={styles.form}>
        <div style={styles.formGroup}>
          <label style={styles.label}>Incident Type</label>
          <select
            value={formData.type}
            onChange={(e) => setFormData({ ...formData, type: e.target.value })}
            style={styles.select}
          >
            <option value="fire">🔥 Fire</option>
            <option value="accident">🚗 Accident</option>
            <option value="flood">🌊 Flood</option>
            <option value="medical">🏥 Medical Emergency</option>
            <option value="other">⚠️ Other</option>
          </select>
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Severity: {formData.severity}/5</label>
          <input
            type="range"
            min="1"
            max="5"
            value={formData.severity}
            onChange={(e) => setFormData({ ...formData, severity: e.target.value })}
            style={styles.slider}
          />
          <div style={styles.severityLabels}>
            <span>Low</span>
            <span>Critical</span>
          </div>
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>Location</label>
          <button
            type="button"
            onClick={getCurrentLocation}
            disabled={gettingLocation}
            style={styles.locationButton}
          >
            {gettingLocation ? '📍 Getting location...' : '📍 Get Current Location'}
          </button>
          
          {location && (
            <div style={styles.coordinates}>
              <p>Lat: {location.latitude.toFixed(6)}</p>
              <p>Lng: {location.longitude.toFixed(6)}</p>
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
            opacity: (submitting || !formData.latitude || !formData.longitude) ? 0.5 : 1
          }}
        >
          {submitting ? '⏳ Submitting...' : '🚨 Report Incident'}
        </button>
      </form>

      <div style={styles.footer}>
        <p>Reports are sent in real-time to the command center</p>
        <p>Offline reports will be retried automatically</p>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#f3f4f6',
    padding: '1rem',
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
    borderRadius: '0.5rem',
    marginBottom: '1rem',
    fontWeight: '500',
    textAlign: 'center',
  },
  queueAlert: {
    backgroundColor: '#fef3c7',
    color: '#92400e',
    padding: '1rem',
    borderRadius: '0.5rem',
    marginBottom: '1rem',
    textAlign: 'center',
  },
  form: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '1rem',
    boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
    border: '1px solid #e5e7eb',
  },
  formGroup: {
    marginBottom: '1.5rem',
  },
  label: {
    display: 'block',
    fontSize: '0.875rem',
    fontWeight: '600',
    color: '#374151',
    marginBottom: '0.5rem',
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
  locationButton: {
    width: '100%',
    padding: '0.75rem',
    backgroundColor: '#3b82f6',
    color: 'white',
    border: 'none',
    borderRadius: '0.5rem',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
  },
  coordinates: {
    marginTop: '0.75rem',
    padding: '0.75rem',
    backgroundColor: '#f3f4f6',
    borderRadius: '0.5rem',
    fontSize: '0.875rem',
    color: '#374151',
  },
  manualInput: {
    marginTop: '0.75rem',
    display: 'flex',
    gap: '0.5rem',
  },
  input: {
    flex: 1,
    padding: '0.75rem',
    border: '1px solid #d1d5db',
    borderRadius: '0.5rem',
    fontSize: '0.875rem',
  },
  submitButton: {
    width: '100%',
    padding: '1rem',
    backgroundColor: '#dc2626',
    color: 'white',
    border: 'none',
    borderRadius: '0.5rem',
    fontSize: '1.125rem',
    fontWeight: 'bold',
    cursor: 'pointer',
    transition: 'opacity 0.2s',
  },
  footer: {
    marginTop: '1.5rem',
    padding: '1rem',
    textAlign: 'center',
    fontSize: '0.75rem',
    color: '#6b7280',
    lineHeight: '1.6',
  }
};

export default Reporter;
