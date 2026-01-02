import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const [theme, setTheme] = useState('system');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState(10);
  const [notificationSound, setNotificationSound] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 'system';
    const savedAutoRefresh = localStorage.getItem('autoRefresh') !== 'false';
    const savedInterval = parseInt(localStorage.getItem('refreshInterval')) || 10;
    const savedSound = localStorage.getItem('notificationSound') === 'true';

    setTheme(savedTheme);
    setAutoRefresh(savedAutoRefresh);
    setRefreshInterval(savedInterval);
    setNotificationSound(savedSound);
  }, []);

  const handleThemeChange = (newTheme) => {
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    
    if (newTheme === 'system') {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      document.body.className = mq.matches ? 'dark' : 'light';
    } else {
      document.body.className = newTheme;
    }
    
    toast.success(`Theme changed to ${newTheme}`);
  };

  const handleAutoRefreshChange = (value) => {
    setAutoRefresh(value);
    localStorage.setItem('autoRefresh', value.toString());
    toast.success(value ? 'Auto-refresh enabled' : 'Auto-refresh disabled');
  };

  const handleIntervalChange = (value) => {
    setRefreshInterval(value);
    localStorage.setItem('refreshInterval', value.toString());
    toast.success(`Refresh interval set to ${value} seconds`);
  };

  const handleSoundChange = (value) => {
    setNotificationSound(value);
    localStorage.setItem('notificationSound', value.toString());
    toast.success(value ? 'Notification sound enabled' : 'Notification sound disabled');
  };

  const clearAllData = () => {
    if (confirm('Are you sure you want to clear all local data? This will remove all personas from this browser.')) {
      localStorage.removeItem('personaIds');
      localStorage.removeItem('readMap');
      toast.success('All local data cleared');
      setTimeout(() => window.location.reload(), 1000);
    }
  };

  return (
    <div style={{ padding: '2rem', maxWidth: 800, margin: '0 auto' }}>
      <h1 style={{ marginBottom: '2rem' }}>⚙️ Settings</h1>

      {/* Appearance */}
      <div style={{
        background: 'var(--card)',
        padding: '2rem',
        borderRadius: '12px',
        border: '1px solid var(--border)',
        marginBottom: '2rem'
      }}>
        <h2 style={{ marginBottom: '1.5rem' }}>🎨 Appearance</h2>
        
        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>
            Theme
          </label>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button
              onClick={() => handleThemeChange('light')}
              style={{
                padding: '0.8rem 1.5rem',
                background: theme === 'light' ? '#4CAF50' : 'var(--highlight)',
                color: theme === 'light' ? 'white' : 'var(--text)',
                border: '1px solid var(--border)',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: theme === 'light' ? 600 : 400
              }}
            >
              ☀️ Light
            </button>
            <button
              onClick={() => handleThemeChange('dark')}
              style={{
                padding: '0.8rem 1.5rem',
                background: theme === 'dark' ? '#4CAF50' : 'var(--highlight)',
                color: theme === 'dark' ? 'white' : 'var(--text)',
                border: '1px solid var(--border)',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: theme === 'dark' ? 600 : 400
              }}
            >
              🌙 Dark
            </button>
            <button
              onClick={() => handleThemeChange('system')}
              style={{
                padding: '0.8rem 1.5rem',
                background: theme === 'system' ? '#4CAF50' : 'var(--highlight)',
                color: theme === 'system' ? 'white' : 'var(--text)',
                border: '1px solid var(--border)',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: theme === 'system' ? 600 : 400
              }}
            >
              🖥 System
            </button>
          </div>
        </div>
      </div>

      {/* Notifications */}
      <div style={{
        background: 'var(--card)',
        padding: '2rem',
        borderRadius: '12px',
        border: '1px solid var(--border)',
        marginBottom: '2rem'
      }}>
        <h2 style={{ marginBottom: '1.5rem' }}>🔔 Notifications</h2>
        
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.5rem'
        }}>
          <div>
            <div style={{ fontWeight: 500, marginBottom: '0.25rem' }}>
              Auto-refresh Messages
            </div>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              Automatically check for new emails
            </div>
          </div>
          <label style={{ cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => handleAutoRefreshChange(e.target.checked)}
              style={{ width: '20px', height: '20px', cursor: 'pointer' }}
            />
          </label>
        </div>

        {autoRefresh && (
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>
              Refresh Interval: {refreshInterval} seconds
            </label>
            <input
              type="range"
              min="5"
              max="60"
              step="5"
              value={refreshInterval}
              onChange={(e) => handleIntervalChange(parseInt(e.target.value))}
              style={{ width: '100%' }}
            />
          </div>
        )}

        <div style={{
          display: 'flex',
          justifyContent:'space-between',
          alignItems: 'center'
        }}>
          <div>
            <div style={{ fontWeight: 500, marginBottom: '0.25rem' }}>
              Notification Sound
            </div>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              Play sound when new email arrives
            </div>
          </div>
          <label style={{ cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={notificationSound}
              onChange={(e) => handleSoundChange(e.target.checked)}
              style={{ width: '20px', height: '20px', cursor: 'pointer' }}
            />
          </label>
        </div>
      </div>

      {/* Data Management */}
      <div style={{
        background: 'var(--card)',
        padding: '2rem',
        borderRadius: '12px',
        border: '1px solid var(--border)',
        marginBottom: '2rem'
      }}>
        <h2 style={{ marginBottom: '1.5rem' }}>💾 Data Management</h2>
        
        <div style={{ marginBottom: '1rem' }}>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
            Clear all locally stored personas and settings. This action cannot be undone.
          </p>
          <button
            onClick={clearAllData}
            style={{
              padding: '0.8rem 1.5rem',
              background: '#f44336',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: 600
            }}
          >
            🗑 Clear All Data
          </button>
        </div>
      </div>

      {/* About */}
      <div style={{
        background: 'var(--card)',
        padding: '2rem',
        borderRadius: '12px',
        border: '1px solid var(--border)'
      }}>
        <h2 style={{ marginBottom: '1.5rem' }}>ℹ️ About TempPersona</h2>
        
        <div style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>
          <p><strong>Version:</strong> 1.1.0</p>
          <p><strong>Powered by:</strong> Mail.tm API</p>
          <p><strong>Avatars:</strong> DiceBear API</p>
          <p style={{ marginTop: '1rem' }}>
            TempPersona is a privacy-focused platform for generating temporary email addresses, avatars, and identities. Perfect for testing, sign-ups, or maintaining privacy online.
          </p>
        </div>
      </div>
    </div>
  );
}