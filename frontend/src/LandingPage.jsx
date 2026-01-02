import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from './AuthContext';

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <div style={{ padding: '2rem', maxWidth: 1100, margin: '0 auto' }}>
      {/* Hero Section */}
      <div style={{
        textAlign: 'center',
        padding: '4rem 2rem',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        borderRadius: '12px',
        color: 'white',
        marginBottom: '3rem'
      }}>
        <h1 style={{ fontSize: '3rem', margin: '0 0 1rem 0' }}>
          🎭 TempPersona
        </h1>
        <p style={{ fontSize: '1.5rem', margin: '0 0 2rem 0', opacity: 0.9 }}>
          Generate Temporary Email, Avatar & Identity in Seconds
        </p>
        <p style={{ fontSize: '1.1rem', maxWidth: 600, margin: '0 auto 2rem', opacity: 0.85 }}>
          Perfect for testing, privacy, or quick sign-ups. No registration required!
        </p>
        <Link to="/dashboard" style={{
          display: 'inline-block',
          padding: '1rem 2.5rem',
          background: 'white',
          color: '#667eea',
          textDecoration: 'none',
          borderRadius: '8px',
          fontSize: '1.2rem',
          fontWeight: 600,
          boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
        }}>
          🚀 Get Started Now
        </Link>
      </div>

      {/* Features */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '2rem',
        marginBottom: '3rem'
      }}>
        <div style={{
          padding: '2rem',
          background: 'var(--card)',
          borderRadius: '8px',
          border: '1px solid var(--border)'
        }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📧</div>
          <h3>Temporary Email</h3>
          <p style={{ color: 'var(--text-muted)' }}>
            Get a disposable email address powered by Mail.tm. Expires in 48 hours.
          </p>
        </div>

        <div style={{
          padding: '2rem',
          background: 'var(--card)',
          borderRadius: '8px',
          border: '1px solid var(--border)'
        }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎨</div>
          <h3>Unique Avatar</h3>
          <p style={{ color: 'var(--text-muted)' }}>
            Each persona gets a randomly generated avatar using DiceBear API.
          </p>
        </div>

        <div style={{
          padding: '2rem',
          background: 'var(--card)',
          borderRadius: '8px',
          border: '1px solid var(--border)'
        }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>👤</div>
          <h3>Random Identity</h3>
          <p style={{ color: 'var(--text-muted)' }}>
            Get a realistic fake name for complete anonymity online.
          </p>
        </div>

        <div style={{
          padding: '2rem',
          background: 'var(--card)',
          borderRadius: '8px',
          border: '1px solid var(--border)'
        }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⚡</div>
          <h3>Instant Setup</h3>
          <p style={{ color: 'var(--text-muted)' }}>
            Create unlimited personas in seconds. No forms, no verification.
          </p>
        </div>

        <div style={{
          padding: '2rem',
          background: 'var(--card)',
          borderRadius: '8px',
          border: '1px solid var(--border)'
        }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔒</div>
          <h3>Privacy First</h3>
          <p style={{ color: 'var(--text-muted)' }}>
            No tracking, no data collection. Use anonymously without an account.
          </p>
        </div>

        <div style={{
          padding: '2rem',
          background: 'var(--card)',
          borderRadius: '8px',
          border: '1px solid var(--border)'
        }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>☁️</div>
          <h3>Cloud Sync (Optional)</h3>
          <p style={{ color: 'var(--text-muted)' }}>
            Create an account to save and sync your personas across devices.
          </p>
        </div>
      </div>

      {/* CTA Section */}
      {!user && (
        <div style={{
          textAlign: 'center',
          padding: '3rem 2rem',
          background: 'var(--card)',
          borderRadius: '8px',
          border: '1px solid var(--border)'
        }}>
          <h2 style={{ marginBottom: '1rem' }}>Want to Save Your Personas?</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
            Create a free account to sync your personas across devices and access them anytime.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <Link to="/register" style={{
              padding: '0.8rem 2rem',
              background: '#4CAF50',
              color: 'white',
              textDecoration: 'none',
              borderRadius: '6px',
              fontWeight: 600
            }}>
              Create Account
            </Link>
            <Link to="/login" style={{
              padding: '0.8rem 2rem',
              background: 'transparent',
              color: 'var(--text)',
              textDecoration: 'none',
              borderRadius: '6px',
              border: '2px solid var(--border)',
              fontWeight: 600
            }}>
              Login
            </Link>
          </div>
        </div>
      )}

      {/* How It Works */}
      <div style={{ marginTop: '4rem', textAlign: 'center' }}>
        <h2 style={{ marginBottom: '2rem' }}>How It Works</h2>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '2rem'
        }}>
          <div>
            <div style={{
              width: '60px',
              height: '60px',
              background: '#4CAF50',
              color: 'white',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.5rem',
              fontWeight: 700,
              margin: '0 auto 1rem'
            }}>1</div>
            <h4>Click "Get Started"</h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              No signup needed
            </p>
          </div>

          <div>
            <div style={{
              width: '60px',
              height: '60px',
              background: '#2196F3',
              color: 'white',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.5rem',
              fontWeight: 700,
              margin: '0 auto 1rem'
            }}>2</div>
            <h4>Create Persona</h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Get email, name, avatar instantly
            </p>
          </div>

          <div>
            <div style={{
              width: '60px',
              height: '60px',
              background: '#FF9800',
              color: 'white',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.5rem',
              fontWeight: 700,
              margin: '0 auto 1rem'
            }}>3</div>
            <h4>Receive Emails</h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Check inbox in real-time
            </p>
          </div>

          <div>
            <div style={{
              width: '60px',
              height: '60px',
              background: '#9C27B0',
              color: 'white',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.5rem',
              fontWeight: 700,
              margin: '0 auto 1rem'
            }}>4</div>
            <h4>Auto-Expire</h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Persona expires in 48 hours
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}