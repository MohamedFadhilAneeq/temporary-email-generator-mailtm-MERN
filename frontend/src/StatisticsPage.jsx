import React, { useState, useEffect } from 'react';

export default function StatisticsPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const res = await fetch('http://localhost:8080/api/stats');
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (err) {
      console.error('Failed to load stats', err);
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center' }}>
        <p>Loading statistics...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', maxWidth: 1100, margin: '0 auto' }}>
      <h1 style={{ marginBottom: '2rem' }}>📊 Statistics</h1>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '2rem',
        marginBottom: '3rem'
      }}>
        <div style={{
          padding: '2rem',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          borderRadius: '12px',
          color: 'white',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>
            {stats?.totalPersonas || 0}
          </div>
          <div style={{ fontSize: '1.2rem', fontWeight: 500 }}>
            Total Personas Created
          </div>
        </div>

        <div style={{
          padding: '2rem',
          background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
          borderRadius: '12px',
          color: 'white',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>
            {stats?.activePersonas || 0}
          </div>
          <div style={{ fontSize: '1.2rem', fontWeight: 500 }}>
            Active Personas
          </div>
        </div>

        <div style={{
          padding: '2rem',
          background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
          borderRadius: '12px',
          color: 'white',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>
            {stats?.totalMessages || 0}
          </div>
          <div style={{ fontSize: '1.2rem', fontWeight: 500 }}>
            Total Emails Received
          </div>
        </div>
      </div>

      <div style={{
        background: 'var(--card)',
        padding: '2rem',
        borderRadius: '12px',
        border: '1px solid var(--border)'
      }}>
        <h2 style={{ marginBottom: '1.5rem' }}>📈 Platform Overview</h2>
        
        <div style={{ marginBottom: '1.5rem' }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginBottom: '0.5rem'
          }}>
            <span>Average Messages per Persona</span>
            <strong>
              {stats?.totalPersonas > 0 
                ? (stats.totalMessages / stats.totalPersonas).toFixed(1)
                : '0'}
            </strong>
          </div>
          <div style={{
            height: '8px',
            background: 'var(--border)',
            borderRadius: '4px',
            overflow: 'hidden'
          }}>
            <div style={{
              height: '100%',
              background: '#4CAF50',
              width: `${Math.min(100, (stats?.totalMessages / stats?.totalPersonas || 0) * 10)}%`,
              borderRadius: '4px'
            }} />
          </div>
        </div>

        <div style={{ marginBottom: '1.5rem' }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginBottom: '0.5rem'
          }}>
            <span>Persona Activity Rate</span>
            <strong>
              {stats?.totalPersonas > 0 
                ? ((stats.activePersonas / stats.totalPersonas) * 100).toFixed(0)
                : '0'}%
            </strong>
          </div>
          <div style={{
            height: '8px',
            background: 'var(--border)',
            borderRadius: '4px',
            overflow: 'hidden'
          }}>
            <div style={{
              height: '100%',
              background: '#2196F3',
              width: `${stats?.totalPersonas > 0 ? (stats.activePersonas / stats.totalPersonas) * 100 : 0}%`,
              borderRadius: '4px'
            }} />
          </div>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1rem',
          marginTop: '2rem'
        }}>
          <div style={{
            padding: '1rem',
            background: 'var(--highlight)',
            borderRadius: '8px',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
              Expired Personas
            </div>
            <div style={{ fontSize: '1.8rem', fontWeight: 600 }}>
              {(stats?.totalPersonas || 0) - (stats?.activePersonas || 0)}
            </div>
          </div>

          <div style={{
            padding: '1rem',
            background: 'var(--highlight)',
            borderRadius: '8px',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
              Platform Status
            </div>
            <div style={{ fontSize: '1.8rem', fontWeight: 600, color: '#4CAF50' }}>
              ✓ Active
            </div>
          </div>
        </div>
      </div>

      <div style={{
        marginTop: '2rem',
        padding: '1.5rem',
        background: 'var(--card)',
        borderRadius: '8px',
        border: '1px solid var(--border)',
        textAlign: 'center'
      }}>
        <p style={{ color: 'var(--text-muted)', margin: 0 }}>
          💡 Statistics update in real-time based on active personas
        </p>
      </div>
    </div>
  );
}