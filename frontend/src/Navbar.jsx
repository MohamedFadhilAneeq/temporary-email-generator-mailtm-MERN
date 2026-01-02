import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <nav style={{
      background: 'var(--card)',
      padding: '1rem 2rem',
      borderBottom: '1px solid var(--border)',
      marginBottom: '2rem'
    }}>
      <div style={{
        maxWidth: 1200,
        margin: '0 auto',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
          <Link to="/" style={{
            fontSize: '1.5rem',
            fontWeight: 700,
            textDecoration: 'none',
            color: 'var(--text)'
          }}>
            🎭 TempPersona
          </Link>
          
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <Link to="/dashboard" style={{
              textDecoration: 'none',
              color: isActive('/dashboard') ? '#4CAF50' : 'var(--text)',
              fontWeight: isActive('/dashboard') ? 600 : 400
            }}>
              Dashboard
            </Link>
            <Link to="/statistics" style={{
              textDecoration: 'none',
              color: isActive('/statistics') ? '#4CAF50' : 'var(--text)',
              fontWeight: isActive('/statistics') ? 600 : 400
            }}>
              Statistics
            </Link>
            <Link to="/settings" style={{
              textDecoration: 'none',
              color: isActive('/settings') ? '#4CAF50' : 'var(--text)',
              fontWeight: isActive('/settings') ? 600 : 400
            }}>
              Settings
            </Link>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          {user ? (
            <>
              <span style={{ color: 'var(--text-muted)' }}>
                👤 {user.name}
              </span>
              <Link to="/account" style={{
                textDecoration: 'none',
                padding: '0.5rem 1rem',
                background: '#2196F3',
                color: 'white',
                borderRadius: '6px',
                fontWeight: 500
              }}>
                Account
              </Link>
              <button onClick={logout} style={{
                padding: '0.5rem 1rem',
                background: '#f44336',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: 500
              }}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" style={{
                textDecoration: 'none',
                padding: '0.5rem 1rem',
                background: '#4CAF50',
                color: 'white',
                borderRadius: '6px',
                fontWeight: 500
              }}>
                Login
              </Link>
              <Link to="/register" style={{
                textDecoration: 'none',
                padding: '0.5rem 1rem',
                background: '#2196F3',
                color: 'white',
                borderRadius: '6px',
                fontWeight: 500
              }}>
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}