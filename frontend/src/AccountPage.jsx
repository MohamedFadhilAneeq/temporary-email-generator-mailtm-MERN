import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

export default function AccountPage() {
  const { user, token, logout } = useAuth();
  const [personas, setPersonas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && token) {
      loadUserPersonas();
    }
  }, [user, token]);

  const loadUserPersonas = async () => {
    try {
      const res = await fetch('http://localhost:8080/api/user/personas', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setPersonas(data);
      }
    } catch (err) {
      console.error('Failed to load personas', err);
      toast.error('Failed to load your personas');
    }
    setLoading(false);
  };

  if (!user) {
    return <Navigate to="/login" />;
  }

  return (
    <div style={{ padding: '2rem', maxWidth: 900, margin: '0 auto' }}>
      <h1 style={{ marginBottom: '2rem' }}>👤 My Account</h1>

      {/* User Info */}
      <div style={{
        background: 'var(--card)',
        padding: '2rem',
        borderRadius: '12px',
        border: '1px solid var(--border)',
        marginBottom: '2rem'
      }}>
        <h2 style={{ marginBottom: '1.5rem' }}>Profile Information</h2>
        
        <div style={{ marginBottom: '1rem' }}>
          <strong>Name:</strong> {user.name}
        </div>
        <div style={{ marginBottom: '1rem' }}>
          <strong>Email:</strong> {user.email}
        </div>
        <div style={{ marginBottom: '1rem' }}>
          <strong>User ID:</strong> <code>{user.id}</code>
        </div>
        
        <button
          onClick={() => {
            logout();
            toast.success('Logged out successfully');
          }}
          style={{
            marginTop: '1rem',
            padding: '0.8rem 1.5rem',
            background: '#f44336',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: 600
          }}
        >
          Logout
        </button>
      </div>

      {/* Cloud Personas */}
      <div style={{
        background: 'var(--card)',
        padding: '2rem',
        borderRadius: '12px',
        border: '1px solid var(--border)'
      }}>
        <h2 style={{ marginBottom: '1.5rem' }}>☁️ Cloud-Synced Personas</h2>
        
        {loading ? (
          <p>Loading your personas...</p>
        ) : personas.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '2rem',
            color: 'var(--text-muted)'
          }}>
            <p style={{ fontSize: '3rem', marginBottom: '1rem' }}>📭</p>
            <p>No cloud-synced personas yet.</p>
            <p style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>
              Create personas while logged in to sync them to your account.
            </p>
          </div>
        ) : (
          <div>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
              You have <strong>{personas.length}</strong> persona(s) synced to your account.
            </p>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {personas.map(p => {
                const now = Date.now();
                const remainingMs = (p.expiresAt || 0) - now;
                const isExpired = remainingMs <= 0;
                
                return (
                  <div
                    key={p.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '1rem',
                      padding: '1rem',
                      background: 'var(--highlight)',
                      borderRadius: '8px',
                      border: '1px solid var(--border)'
                    }}
                  >
                    <img
                      src={p.avatar}
                      alt={p.name}
                      width="60"
                      height="60"
                      style={{ borderRadius: '8px' }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>
                        {p.name}
                      </div>
                      <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                        {p.email}
                      </div>
                      <div style={{
                        fontSize: '0.85rem',
                        marginTop: '0.5rem',
                        color: isExpired ? '#f44336' : '#4CAF50',
                        fontWeight: 500
                      }}>
                        {isExpired ? '⏱ Expired' : `⏳ ${Math.floor(remainingMs / 3600000)}h remaining`}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div style={{
        marginTop: '2rem',
        padding: '1.5rem',
        background: '#e3f2fd',
        borderRadius: '8px',
        border: '1px solid #2196F3'
      }}>
        <p style={{ margin: 0, color: '#1565c0' }}>
          💡 <strong>Cloud Sync Benefits:</strong> Access your personas from any device, automatic backup, and sync across browsers.
        </p>
      </div>
    </div>
  );
}