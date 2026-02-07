import React, { useEffect, useState } from 'react';

/**
 * Network Health Metrics Panel
 * Displays 5G network performance metrics in real-time
 */
function NetworkMetricsPanel({ networkMode, incidents, queueDepth = 0 }) {
  const [metrics, setMetrics] = useState({
    latency: 0,
    queueDepth: 0,
    retryCount: 0,
    messageDelay: 0,
    throughput: 100,
    packetLoss: 0,
    jitter: 0
  });

  const [history, setHistory] = useState([]);

  useEffect(() => {
    // Simulate network metrics based on mode
    const calculateMetrics = () => {
      let latency, delay, throughput, packetLoss, jitter;
      
      switch (networkMode) {
        case 'good':
          latency = 5 + Math.random() * 10; // 5-15ms
          delay = 0;
          throughput = 95 + Math.random() * 5; // 95-100%
          packetLoss = Math.random() * 0.5; // 0-0.5%
          jitter = 1 + Math.random() * 2; // 1-3ms
          break;
        case 'degraded':
          latency = 50 + Math.random() * 100; // 50-150ms
          delay = 2000 + Math.random() * 3000; // 2-5s
          throughput = 40 + Math.random() * 30; // 40-70%
          packetLoss = 2 + Math.random() * 5; // 2-7%
          jitter = 20 + Math.random() * 30; // 20-50ms
          break;
        case 'offline':
          latency = 0;
          delay = 0;
          throughput = 0;
          packetLoss = 100;
          jitter = 0;
          break;
        default:
          latency = 10;
          delay = 0;
          throughput = 100;
          packetLoss = 0;
          jitter = 2;
      }

      const newMetrics = {
        latency: Math.round(latency),
        queueDepth: queueDepth,
        retryCount: networkMode === 'offline' ? queueDepth : 0,
        messageDelay: Math.round(delay),
        throughput: Math.round(throughput),
        packetLoss: parseFloat(packetLoss.toFixed(2)),
        jitter: Math.round(jitter)
      };

      setMetrics(newMetrics);
      
      // Keep last 20 latency readings for sparkline
      setHistory(prev => {
        const updated = [...prev, latency];
        return updated.slice(-20);
      });
    };

    calculateMetrics();
    const interval = setInterval(calculateMetrics, 2000);
    return () => clearInterval(interval);
  }, [networkMode, queueDepth]);

  const getHealthColor = (metric, thresholds) => {
    if (metric <= thresholds.good) return '#10b981';
    if (metric <= thresholds.warning) return '#f59e0b';
    return '#ef4444';
  };

  const getHealthStatus = () => {
    if (networkMode === 'offline') return { label: 'OFFLINE', color: '#ef4444' };
    if (networkMode === 'degraded') return { label: 'DEGRADED', color: '#f59e0b' };
    return { label: 'OPTIMAL', color: '#10b981' };
  };

  const healthStatus = getHealthStatus();

  const renderSparkline = () => {
    if (history.length < 2) return null;
    
    const max = Math.max(...history, 1);
    const min = Math.min(...history);
    const range = max - min || 1;
    
    const points = history.map((val, i) => {
      const x = (i / (history.length - 1)) * 100;
      const y = 100 - ((val - min) / range) * 100;
      return `${x},${y}`;
    }).join(' ');

    return (
      <svg 
        width="100%" 
        height="30" 
        viewBox="0 0 100 100" 
        preserveAspectRatio="none"
        style={{ marginTop: '8px' }}
      >
        <polyline
          points={points}
          fill="none"
          stroke={getHealthColor(metrics.latency, { good: 30, warning: 100 })}
          strokeWidth="3"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    );
  };

  const MetricCard = ({ icon, label, value, unit, color, threshold }) => (
    <div style={{
      background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(37, 99, 235, 0.05))',
      border: '1px solid rgba(59, 130, 246, 0.3)',
      borderRadius: '8px',
      padding: '12px',
      display: 'flex',
      flexDirection: 'column',
      gap: '4px'
    }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center' 
      }}>
        <span style={{ fontSize: '20px' }}>{icon}</span>
        <span style={{
          fontSize: '18px',
          fontWeight: 'bold',
          color: threshold ? getHealthColor(value, threshold) : color || '#3b82f6'
        }}>
          {value}{unit}
        </span>
      </div>
      <div style={{
        fontSize: '11px',
        color: '#9ca3af',
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: '0.5px'
      }}>
        {label}
      </div>
    </div>
  );

  return (
    <div style={{
      background: 'linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%)',
      borderRadius: '12px',
      padding: '16px',
      color: 'white',
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)'
    }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '16px',
        paddingBottom: '12px',
        borderBottom: '2px solid rgba(255, 255, 255, 0.2)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '24px' }}>📡</span>
          <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 'bold' }}>
            5G Network Health
          </h3>
        </div>
        <div style={{
          backgroundColor: healthStatus.color,
          color: 'white',
          padding: '6px 12px',
          borderRadius: '20px',
          fontSize: '11px',
          fontWeight: 'bold',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          boxShadow: `0 0 12px ${healthStatus.color}80`
        }}>
          <span style={{ 
            width: '8px', 
            height: '8px', 
            backgroundColor: 'white',
            borderRadius: '50%',
            animation: networkMode === 'offline' ? 'none' : 'pulse 2s infinite'
          }} />
          {healthStatus.label}
        </div>
      </div>

      {/* Primary Metrics Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 1fr)',
        gap: '10px',
        marginBottom: '12px'
      }}>
        <MetricCard
          icon="⚡"
          label="Latency"
          value={metrics.latency}
          unit="ms"
          threshold={{ good: 30, warning: 100 }}
        />
        <MetricCard
          icon="📊"
          label="Throughput"
          value={metrics.throughput}
          unit="%"
          threshold={{ good: 80, warning: 50 }}
        />
        <MetricCard
          icon="📦"
          label="Queue Depth"
          value={metrics.queueDepth}
          unit=""
          threshold={{ good: 5, warning: 15 }}
        />
        <MetricCard
          icon="🔄"
          label="Retry Count"
          value={metrics.retryCount}
          unit=""
          threshold={{ good: 3, warning: 10 }}
        />
      </div>

      {/* Latency Sparkline */}
      {networkMode !== 'offline' && (
        <div style={{
          background: 'rgba(0, 0, 0, 0.3)',
          borderRadius: '8px',
          padding: '10px',
          marginBottom: '12px'
        }}>
          <div style={{
            fontSize: '11px',
            color: '#d1d5db',
            marginBottom: '4px',
            fontWeight: '600'
          }}>
            📈 LATENCY TREND
          </div>
          {renderSparkline()}
        </div>
      )}

      {/* Secondary Metrics */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '8px',
        fontSize: '11px'
      }}>
        <div style={{
          background: 'rgba(0, 0, 0, 0.3)',
          padding: '8px',
          borderRadius: '6px',
          textAlign: 'center'
        }}>
          <div style={{ color: '#d1d5db', marginBottom: '4px' }}>Delay</div>
          <div style={{ 
            fontWeight: 'bold', 
            fontSize: '13px',
            color: getHealthColor(metrics.messageDelay, { good: 1000, warning: 3000 })
          }}>
            {(metrics.messageDelay / 1000).toFixed(1)}s
          </div>
        </div>
        <div style={{
          background: 'rgba(0, 0, 0, 0.3)',
          padding: '8px',
          borderRadius: '6px',
          textAlign: 'center'
        }}>
          <div style={{ color: '#d1d5db', marginBottom: '4px' }}>Loss</div>
          <div style={{ 
            fontWeight: 'bold', 
            fontSize: '13px',
            color: getHealthColor(metrics.packetLoss, { good: 1, warning: 5 })
          }}>
            {metrics.packetLoss}%
          </div>
        </div>
        <div style={{
          background: 'rgba(0, 0, 0, 0.3)',
          padding: '8px',
          borderRadius: '6px',
          textAlign: 'center'
        }}>
          <div style={{ color: '#d1d5db', marginBottom: '4px' }}>Jitter</div>
          <div style={{ 
            fontWeight: 'bold', 
            fontSize: '13px',
            color: getHealthColor(metrics.jitter, { good: 10, warning: 30 })
          }}>
            {metrics.jitter}ms
          </div>
        </div>
      </div>

      {/* Offline Queue Warning */}
      {networkMode === 'offline' && metrics.queueDepth > 0 && (
        <div style={{
          marginTop: '12px',
          background: 'rgba(239, 68, 68, 0.2)',
          border: '1px solid #ef4444',
          borderRadius: '8px',
          padding: '10px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          animation: 'pulse 2s infinite'
        }}>
          <span style={{ fontSize: '18px' }}>⚠️</span>
          <div style={{ fontSize: '12px' }}>
            <strong>{metrics.queueDepth}</strong> messages queued for delivery
          </div>
        </div>
      )}

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }
      `}</style>
    </div>
  );
}

export default NetworkMetricsPanel;
