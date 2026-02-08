import React, { useState, useEffect } from 'react';

/**
 * Surge Mode Alert Banner
 * Displays when system detects surge conditions
 */
function SurgeModeAlert({ surgeMetrics = null }) {
  if (!surgeMetrics || !surgeMetrics.is_surge) return null;

  return (
    <div style={{
      background: 'linear-gradient(135deg, #dc2626 0%, #ef4444 100%)',
      borderRadius: '12px',
      padding: '16px',
      marginBottom: '16px',
      color: 'white',
      boxShadow: '0 4px 16px rgba(220, 38, 38, 0.4)',
      animation: 'urgentPulse 2s ease-in-out infinite',
      border: '2px solid rgba(255, 255, 255, 0.3)'
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        marginBottom: '8px'
      }}>
        <span style={{ fontSize: '28px' }}>🚨</span>
        <div>
          <h3 style={{ 
            margin: 0, 
            fontSize: '18px',
            fontWeight: 'bold',
            textTransform: 'uppercase',
            letterSpacing: '1px'
          }}>
            SURGE MODE ACTIVE
          </h3>
          <div style={{ 
            fontSize: '13px', 
            opacity: 0.95,
            marginTop: '4px'
          }}>
            High incident volume detected - Emergency protocols engaged
          </div>
        </div>
      </div>
      
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '12px',
        marginTop: '12px',
        paddingTop: '12px',
        borderTop: '1px solid rgba(255, 255, 255, 0.3)'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '24px', fontWeight: 'bold' }}>
            {surgeMetrics.recent_count}
          </div>
          <div style={{ fontSize: '11px', opacity: 0.9 }}>
            Recent Incidents
          </div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '24px', fontWeight: 'bold' }}>
            {surgeMetrics.threshold}
          </div>
          <div style={{ fontSize: '11px', opacity: 0.9 }}>
            Threshold
          </div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '24px', fontWeight: 'bold' }}>
            {Math.floor(surgeMetrics.window_seconds / 60)}m
          </div>
          <div style={{ fontSize: '11px', opacity: 0.9 }}>
            Time Window
          </div>
        </div>
      </div>

      <style>{`
        @keyframes urgentPulse {
          0%, 100% {
            transform: scale(1);
            box-shadow: 0 4px 16px rgba(220, 38, 38, 0.4);
          }
          50% {
            transform: scale(1.02);
            box-shadow: 0 8px 24px rgba(220, 38, 38, 0.6);
          }
        }
      `}</style>
    </div>
  );
}

/**
 * Allocation Reason Tooltip
 * Shows why a resource was assigned to an incident
 */
function AllocationReasonTooltip({ incidentId, visible = false, onClose }) {
  const [reason, setReason] = useState('Loading...');
  const [details, setDetails] = useState(null);

  useEffect(() => {
    if (visible && incidentId) {
      fetch(`${window.location.protocol}//${window.location.hostname === 'localhost' ? 'localhost' : window.location.hostname}:8000/incident/${incidentId}/allocation_reason`)
        .then(res => res.json())
        .then(data => {
          setReason(data.allocation_reason);
          setDetails(data);
        })
        .catch(() => setReason('Unable to fetch allocation details'));
    }
  }, [visible, incidentId]);

  if (!visible) return null;

  return (
    <div style={{
      position: 'fixed',
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
      border: '2px solid #3b82f6',
      borderRadius: '12px',
      padding: '20px',
      maxWidth: '500px',
      width: '90%',
      color: 'white',
      boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)',
      zIndex: 10000
    }}>
      {/* Backdrop */}
      <div 
        onClick={onClose}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.7)',
          zIndex: -1
        }}
      />
      
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '16px',
        paddingBottom: '12px',
        borderBottom: '2px solid rgba(59, 130, 246, 0.3)'
      }}>
        <h3 style={{ 
          margin: 0, 
          fontSize: '18px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <span style={{ fontSize: '24px' }}>🧠</span>
          Allocation Intelligence
        </h3>
        <button
          onClick={onClose}
          style={{
            background: 'rgba(239, 68, 68, 0.2)',
            border: '1px solid #ef4444',
            borderRadius: '6px',
            color: 'white',
            cursor: 'pointer',
            padding: '6px 12px',
            fontSize: '14px',
            fontWeight: 'bold'
          }}
        >
          ✕ Close
        </button>
      </div>

      {details && (
        <div style={{ marginBottom: '16px' }}>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(2, 1fr)', 
            gap: '10px',
            marginBottom: '16px'
          }}>
            <div style={{
              background: 'rgba(59, 130, 246, 0.1)',
              border: '1px solid rgba(59, 130, 246, 0.3)',
              borderRadius: '8px',
              padding: '10px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '12px', opacity: 0.7, marginBottom: '4px' }}>
                Incident ID
              </div>
              <div style={{ fontSize: '16px', fontWeight: 'bold', fontFamily: 'monospace' }}>
                {details.incident_id}
              </div>
            </div>
            <div style={{
              background: 'rgba(59, 130, 246, 0.1)',
              border: '1px solid rgba(59, 130, 246, 0.3)',
              borderRadius: '8px',
              padding: '10px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '12px', opacity: 0.7, marginBottom: '4px' }}>
                Severity
              </div>
              <div style={{ 
                fontSize: '20px', 
                fontWeight: 'bold',
                color: details.severity >= 4 ? '#ef4444' : details.severity >= 3 ? '#f97316' : '#f59e0b'
              }}>
                {details.severity}/5
              </div>
            </div>
          </div>
          
          <div style={{
            background: 'rgba(59, 130, 246, 0.1)',
            border: '1px solid rgba(59, 130, 246, 0.3)',
            borderRadius: '8px',
            padding: '12px',
            marginBottom: '12px'
          }}>
            <div style={{ fontSize: '12px', opacity: 0.7, marginBottom: '6px', fontWeight: 'bold' }}>
              📋 ASSIGNED RESOURCE
            </div>
            <div style={{ 
              fontSize: '16px', 
              fontWeight: 'bold',
              fontFamily: 'monospace',
              color: '#3b82f6'
            }}>
              {details.assigned_resource || 'None'}
            </div>
          </div>
        </div>
      )}

      <div style={{
        background: 'rgba(16, 185, 129, 0.1)',
        border: '1px solid rgba(16, 185, 129, 0.3)',
        borderRadius: '8px',
        padding: '14px'
      }}>
        <div style={{ 
          fontSize: '12px', 
          opacity: 0.7, 
          marginBottom: '8px',
          fontWeight: 'bold',
          textTransform: 'uppercase',
          letterSpacing: '0.5px'
        }}>
          💡 Allocation Reasoning
        </div>
        <div style={{ 
          fontSize: '14px', 
          lineHeight: '1.6',
          color: '#d1fae5',
          fontFamily: 'monospace',
          whiteSpace: 'pre-wrap'
        }}>
          {reason}
        </div>
      </div>
    </div>
  );
}

/**
 * Intelligence Status Panel
 * Shows current intelligence system metrics
 */
function IntelligenceStatusPanel({ intelligenceData = null }) {
  if (!intelligenceData) return null;

  const { intelligence, surge, network_mode, queue_depth } = intelligenceData;

  return (
    <div style={{
      background: 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)',
      borderRadius: '12px',
      padding: '16px',
      color: 'white',
      boxShadow: '0 4px 12px rgba(124, 58, 237, 0.3)'
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        marginBottom: '12px',
        paddingBottom: '10px',
        borderBottom: '2px solid rgba(255, 255, 255, 0.2)'
      }}>
        <span style={{ fontSize: '24px' }}>🧠</span>
        <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 'bold' }}>
          System Intelligence
        </h3>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 1fr)',
        gap: '10px'
      }}>
        <div style={{
          background: 'rgba(0, 0, 0, 0.2)',
          padding: '10px',
          borderRadius: '8px',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '20px', fontWeight: 'bold' }}>
            {intelligence.active_clusters}
          </div>
          <div style={{ fontSize: '11px', opacity: 0.9 }}>
            Active Clusters
          </div>
        </div>
        
        <div style={{
          background: 'rgba(0, 0, 0, 0.2)',
          padding: '10px',
          borderRadius: '8px',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '20px', fontWeight: 'bold' }}>
            {intelligence.resources_on_cooldown}
          </div>
          <div style={{ fontSize: '11px', opacity: 0.9 }}>
            On Cooldown
          </div>
        </div>
        
        <div style={{
          background: 'rgba(0, 0, 0, 0.2)',
          padding: '10px',
          borderRadius: '8px',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '20px', fontWeight: 'bold' }}>
            {intelligence.escalation_timers_active}
          </div>
          <div style={{ fontSize: '11px', opacity: 0.9 }}>
            Escalation Timers
          </div>
        </div>
        
        <div style={{
          background: 'rgba(0, 0, 0, 0.2)',
          padding: '10px',
          borderRadius: '8px',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '20px', fontWeight: 'bold' }}>
            {intelligence.total_allocations}
          </div>
          <div style={{ fontSize: '11px', opacity: 0.9 }}>
            Total Allocations
          </div>
        </div>
      </div>
    </div>
  );
}

export { SurgeModeAlert, AllocationReasonTooltip, IntelligenceStatusPanel };
