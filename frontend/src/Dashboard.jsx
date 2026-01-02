import React, { useState, useEffect, useRef } from "react";
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

/* ---------- helpers ---------- */
function formatRemaining(ms) {
  if (!ms || ms <= 0) return "Expired";
  const totalSeconds = Math.floor(ms / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  const parts = [];
  if (days) parts.push(days + "d");
  if (hours || days) parts.push(hours + "h");
  parts.push(mins + "m", secs + "s");
  return parts.join(" ");
}

/* ---------- component ---------- */
export default function Dashboard() {
  const { token, user, isAuthenticated } = useAuth();
  const [personas, setPersonas] = useState([]);
  const [activePersona, setActivePersona] = useState(null);
  const [messages, setMessages] = useState([]);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [now, setNow] = useState(Date.now());
  const [loading, setLoading] = useState(false);

  // readMap persisted to localStorage (stores Set per persona)
  const [readMap, setReadMap] = useState(() => {
    const saved = localStorage.getItem("readMap");
    if (!saved) return {};
    const parsed = JSON.parse(saved);
    for (const k in parsed) parsed[k] = new Set(parsed[k]);
    return parsed;
  });

  useEffect(() => {
    const obj = {};
    for (const k in readMap) obj[k] = Array.from(readMap[k]);
    localStorage.setItem("readMap", JSON.stringify(obj));
  }, [readMap]);

  /* TIME tick */
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  /* PERSONA CRUD */
  const createPersona = async () => {
    try {
      const headers = { 'Content-Type': 'application/json' };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      const res = await fetch("http://localhost:8080/api/persona", {
        method: "POST",
        headers
      });
      const data = await res.json();
      if (data?.id) {
        // If NOT logged in, save to localStorage
        if (!isAuthenticated) {
          const existingIds = JSON.parse(localStorage.getItem("personaIds") || "[]");
          const newIds = [...existingIds, data.id];
          localStorage.setItem("personaIds", JSON.stringify(newIds));
        }
        
        setPersonas((prev) => [...prev, data]);
        setActivePersona(data);
        setMessages([]);
        setSelectedMessage(null);
        setReadMap((prev) => ({ ...prev, [data.id]: new Set() }));
        
        if (isAuthenticated) {
          toast.success('Persona created and synced to your account! ☁️');
        } else {
          toast.success('Persona created! Login to sync across devices.');
        }
      }
    } catch (err) {
      console.error("Create persona failed", err);
      toast.error("Failed to create persona");
    }
  };

  // Load personas based on auth status
  const loadPersonas = async () => {
    if (isAuthenticated && token) {
      // LOGGED IN: Load from cloud (backend)
      try {
        const res = await fetch('http://localhost:8080/api/user/personas', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const cloudPersonas = await res.json();
          setPersonas(cloudPersonas);
          
          const newReadMap = { ...readMap };
          cloudPersonas.forEach(p => {
            if (!newReadMap[p.id]) newReadMap[p.id] = new Set();
          });
          setReadMap(newReadMap);
          
          if (cloudPersonas.length > 0 && !activePersona) {
            setActivePersona(cloudPersonas[0]);
          }
        }
      } catch (err) {
        console.error('Failed to load cloud personas', err);
        toast.error('Failed to load your personas');
      }
    } else {
      // NOT LOGGED IN: Load from localStorage
      const ids = JSON.parse(localStorage.getItem("personaIds") || "[]");
      const loaded = [];
      const newReadMap = { ...readMap };
      
      for (const id of ids) {
        try {
          const res = await fetch(`http://localhost:8080/api/persona/${id}`);
          if (res.status === 200) {
            const data = await res.json();
            loaded.push(data);
            if (!newReadMap[id]) newReadMap[id] = new Set();
          }
        } catch {}
      }
      
      setPersonas(loaded);
      setReadMap(newReadMap);
      if (loaded.length > 0 && !activePersona) setActivePersona(loaded[0]);
    }
  };

  // Reload personas when auth status changes
  useEffect(() => {
    loadPersonas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, token]);

  const deletePersona = async (id) => {
    try {
      const headers = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      await fetch(`http://localhost:8080/api/persona/${id}`, {
        method: "DELETE",
        headers
      });
    } catch {}
    
    const updated = personas.filter((p) => p.id !== id);
    setPersonas(updated);
    
    // Only update localStorage if not logged in
    if (!isAuthenticated) {
      localStorage.setItem("personaIds", JSON.stringify(updated.map((p) => p.id)));
    }
    
    setReadMap((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
    
    if (activePersona?.id === id) {
      setActivePersona(updated.length ? updated[0] : null);
      setMessages([]);
      setSelectedMessage(null);
    }
    
    toast.success('Persona deleted');
  };

  /* MESSAGES */
  const loadMessages = async () => {
    if (!activePersona) return;
    setLoading(true);
    try {
      const res = await fetch(
        `http://localhost:8080/api/messages/${activePersona.id}`
      );
      const fetched = res.status === 200 ? await res.json() : [];

      setReadMap((prev) => {
        const copy = { ...prev };
        copy[activePersona.id] = new Set(copy[activePersona.id] || []);
        return copy;
      });

      setMessages(fetched);
    } catch {
      setMessages([]);
      toast.error("Failed to fetch messages.");
    }
    setLoading(false);
  };

  useEffect(() => {
    if (activePersona) {
      loadMessages();
      const iv = setInterval(loadMessages, 10000);
      return () => clearInterval(iv);
    } else setMessages([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePersona]);

  const viewMessage = async (messageId) => {
    if (!activePersona) return;
    try {
      const res = await fetch(
        `http://localhost:8080/api/messages/${activePersona.id}/${messageId}`
      );
      if (res.status === 200) {
        const data = await res.json();
        const idx = messages.findIndex((m) => m.id === messageId);
        setSelectedMessage(data);
        setReadMap((prev) => {
          const copy = { ...prev };
          const s = new Set(copy[activePersona.id] || []);
          s.add(messageId);
          copy[activePersona.id] = s;
          return copy;
        });
        setCurrentIndex(idx >= 0 ? idx : null);
      } else {
        toast.error("Persona expired or message not found.");
      }
    } catch (err) {
      console.error("Failed to fetch message", err);
      toast.error("Failed to fetch message.");
    }
  };

  const markAllAsRead = () => {
    if (!activePersona) return;
    const ids = messages.map((m) => m.id);
    setReadMap((prev) => ({ ...prev, [activePersona.id]: new Set(ids) }));
  };

  /* CLEANUP */
  const cleanupExpiredPersonas = async () => {
    if (isAuthenticated) {
      // For logged-in users, just reload from cloud
      await loadPersonas();
    } else {
      // For anonymous users, clean up localStorage
      const ids = JSON.parse(localStorage.getItem("personaIds") || "[]");
      const valid = [];
      for (const id of ids) {
        try {
          const res = await fetch(`http://localhost:8080/api/persona/${id}`);
          if (res.ok) valid.push(await res.json());
        } catch {}
      }
      localStorage.setItem("personaIds", JSON.stringify(valid.map((x) => x.id)));
      setPersonas(valid);
      setReadMap((prev) => {
        const copy = { ...prev };
        for (const k of Object.keys(copy))
          if (!valid.find((p) => p.id === k)) delete copy[k];
        return copy;
      });
      if (activePersona && !valid.find((p) => p.id === activePersona.id)) {
        setActivePersona(null);
        setMessages([]);
        setSelectedMessage(null);
      }
    }
  };

  useEffect(() => {
    const iv = setInterval(cleanupExpiredPersonas, 15000);
    return () => clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePersona, isAuthenticated]);

  const unreadCount = activePersona?.id
    ? messages.filter(
        (m) =>
          !(readMap[activePersona.id] && readMap[activePersona.id].has(m.id))
      ).length
    : 0;

  /* ----------------- Modal navigation logic ----------------- */
  const [currentIndex, setCurrentIndex] = useState(null);
  const modalContentRef = useRef(null);

  const openMessageByIndex = async (index) => {
    if (index == null || index < 0 || index >= messages.length) return;
    const message = messages[index];
    await viewMessage(message.id);
    setTimeout(() => {
      if (modalContentRef.current) modalContentRef.current.scrollTop = 0;
    }, 0);
  };

  const goPrev = () => {
    if (currentIndex == null) return;
    if (currentIndex > 0) openMessageByIndex(currentIndex - 1);
  };
  const goNext = () => {
    if (currentIndex == null) return;
    if (currentIndex < messages.length - 1) openMessageByIndex(currentIndex + 1);
  };

  useEffect(() => {
    const handler = (e) => {
      if (!selectedMessage) return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      } else if (e.key === "Escape") {
        setSelectedMessage(null);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedMessage, currentIndex, messages]);

  useEffect(() => {
    if (!selectedMessage) {
      setCurrentIndex(null);
      return;
    }
    const idx = messages.findIndex((m) => m.id === selectedMessage?.id);
    setCurrentIndex(idx >= 0 ? idx : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages, selectedMessage]);

  /* ----------------- Render ----------------- */
  return (
    <div
      className="app"
      style={{
        padding: "2rem",
        maxWidth: 1100,
        margin: "0 auto",
        display: "grid",
        gridTemplateColumns: "250px 1fr",
        gap: "2rem",
      }}
    >
      {/* SIDEBAR */}
      <div className="sidebar">
        <button
          onClick={createPersona}
          style={{ padding: "0.6rem 1rem", fontWeight: 600, width: '100%' }}
        >
          + Add Persona
        </button>

        {/* Auth Status Indicator */}
        {isAuthenticated ? (
          <div style={{
            marginTop: 12,
            padding: '8px 12px',
            background: '#e3f2fd',
            borderRadius: 6,
            fontSize: '0.85rem',
            color: '#1565c0',
            border: '1px solid #2196F3'
          }}>
            ☁️ Cloud Sync Active
          </div>
        ) : (
          <div style={{
            marginTop: 12,
            padding: '8px 12px',
            background: '#fff3cd',
            borderRadius: 6,
            fontSize: '0.85rem',
            color: '#856404',
            border: '1px solid #ffc107'
          }}>
            💾 Local Only (Login to sync)
          </div>
        )}

        <h3 style={{ marginTop: 16 }}>
          Personas {isAuthenticated && `(${user?.name})`}
        </h3>
        
        {personas.length === 0 && (
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', padding: '1rem 0' }}>
            No personas yet. Click "Add Persona" to create one!
          </p>
        )}
        
        <ul style={{ listStyle: "none", padding: 0 }}>
          {personas.map((p) => {
            const remainingMs = (p.expiresAt || 0) - now;
            const ttlColor =
              remainingMs <= 0
                ? "#b71c1c"
                : remainingMs < 3600 * 1000
                ? "#e65100"
                : "#1b5e20";
            return (
              <li
                key={p.id}
                style={{
                  cursor: "pointer",
                  padding: "10px 12px",
                  borderRadius: 6,
                  marginBottom: 10,
                  background:
                    activePersona?.id === p.id ? "var(--highlight)" : "var(--card)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <div
                  onClick={() => {
                    setActivePersona(p);
                    setSelectedMessage(null);
                  }}
                  style={{ flex: 1 }}
                >
                  <strong>{p.name}</strong>
                  <br />
                  <small>{p.email}</small>
                  <br />
                  {p.expiresAt && (
                    <div style={{ marginTop: 4 }}>
                      <small
                        style={{
                          color: ttlColor,
                          fontWeight: 600,
                          fontSize: "0.85rem",
                          background: ttlColor + "22",
                          padding: "2px 6px",
                          borderRadius: "4px",
                          display: "inline-block",
                        }}
                      >
                        {remainingMs <= 0
                          ? "⏱ Expired"
                          : `⏳ ${formatRemaining(remainingMs)}`}
                      </small>
                    </div>
                  )}
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deletePersona(p.id);
                  }}
                  style={{
                    background: "#f44336",
                    color: "#fff",
                    border: "none",
                    borderRadius: 4,
                    cursor: "pointer",
                    padding: "4px 8px",
                    fontSize: 14,
                  }}
                >
                  🗑
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* MAIN */}
      <div>
        <h1 style={{ margin: 0 }}>📧 Dashboard</h1>
        {!activePersona ? (
          <div style={{ marginTop: '2rem' }}>
            <p>Click <em>Add Persona</em> to get started.</p>
            {!isAuthenticated && (
              <div style={{
                marginTop: '2rem',
                padding: '1.5rem',
                background: '#e3f2fd',
                borderRadius: '8px',
                border: '1px solid #2196F3'
              }}>
                <p style={{ margin: 0, color: '#1565c0' }}>
                  💡 <strong>Tip:</strong> Login to sync your personas across devices and access them from anywhere!
                </p>
              </div>
            )}
          </div>
        ) : (
          <div style={{ marginTop: 12 }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "220px 1fr",
                gap: "1.5rem",
              }}
            >
              {/* Profile */}
              <div>
                <img
                  src={activePersona.avatar}
                  alt="avatar"
                  width="180"
                  height="180"
                  style={{
                    borderRadius: 12,
                    border: "1px solid var(--border)",
                  }}
                />
                <h2 style={{ marginTop: 12 }}>{activePersona.name}</h2>
                <p>
                  <strong>Email:</strong> {activePersona.email}{" "}
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(activePersona.email);
                      toast.success('Email copied!');
                    }}
                  >
                    Copy
                  </button>
                </p>

                <p
                  style={{
                    marginTop: 8,
                    color:
                      (activePersona.expiresAt || 0) - now <= 0
                        ? "#b71c1c"
                        : (activePersona.expiresAt || 0) - now <
                          3600 * 1000
                        ? "#e65100"
                        : "#1b5e20",
                  }}
                >
                  ⏳ Expires in:{" "}
                  {formatRemaining((activePersona.expiresAt || 0) - now)}
                </p>

                <button
                  onClick={async () => {
                    await deletePersona(activePersona.id);
                    setActivePersona(null);
                  }}
                  style={{
                    marginTop: 6,
                    background: "#ff9800",
                    color: "#fff",
                    padding: "0.4rem 0.9rem",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",
                    display: "inline-block",
                    width: '100%'
                  }}
                >
                  ⏳ Expire Now
                </button>
                
                <button
                  onClick={() => deletePersona(activePersona.id)}
                  style={{
                    marginTop: 8,
                    background: "#f44336",
                    color: "#fff",
                    padding: "0.5rem 1rem",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",
                    width: '100%'
                  }}
                >
                  Delete Persona
                </button>
              </div>

              {/* Inbox */}
              <div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <h3 style={{ margin: 0 }}>
                    Inbox{" "}
                    {unreadCount > 0 && (
                      <span style={{ color: "red" }}>({unreadCount})</span>
                    )}
                  </h3>
                  <div>
                    <button
                      onClick={loadMessages}
                      style={{
                        marginRight: 8,
                        padding: "0.3rem 0.6rem",
                        cursor: "pointer",
                      }}
                    >
                      🔄 Refresh
                    </button>
                    <button
                      onClick={markAllAsRead}
                      style={{
                        padding: "0.3rem 0.6rem",
                        cursor: "pointer",
                      }}
                    >
                      ✓ Mark all read
                    </button>
                  </div>
                </div>

                {loading && <p>Loading...</p>}
                {!messages.length && !loading && (
                  <p>No messages yet. Try sending one to {activePersona.email}</p>
                )}

                <ul style={{ listStyle: "none", padding: 0, marginTop: 12 }}>
                  {messages.map((m, idx) => {
                    const isRead =
                      readMap[activePersona.id] &&
                      readMap[activePersona.id].has(m.id);
                    return (
                      <li
                        key={m.id}
                        className={`inbox-item ${
                          isRead ? "read" : "unread"
                        }`}
                        onClick={() => openMessageByIndex(idx)}
                      >
                        <div style={{ fontWeight: isRead ? 400 : 700 }}>
                          {m.subject || "(no subject)"}
                        </div>
                        <div
                          style={{
                            fontSize: 12,
                            color: "var(--text-muted)",
                          }}
                        >
                          {m.from?.address} ·{" "}
                          {new Date(m.createdAt).toLocaleString()}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* MESSAGE MODAL */}
      {selectedMessage && (
        <div
          className="modal-overlay"
          onClick={() => setSelectedMessage(null)}
        >
          <div
            className="message-modal"
            onClick={(e) => e.stopPropagation()}
            style={{ position: "relative" }}
          >
            <button
              className="modal-nav-arrow left"
              onClick={(e) => {
                e.stopPropagation();
                goPrev();
              }}
              disabled={currentIndex == null || currentIndex <= 0}
              aria-label="Previous message"
            >
              ◀
            </button>

            <button
              className="modal-nav-arrow right"
              onClick={(e) => {
                e.stopPropagation();
                goNext();
              }}
              disabled={
                currentIndex == null || currentIndex >= messages.length - 1
              }
              aria-label="Next message"
            >
              ▶
            </button>

            <div
              ref={modalContentRef}
              id="messageContent"
              style={{ maxHeight: "65vh", overflowY: "auto" }}
            >
              <h2>{selectedMessage.subject || "(no subject)"}</h2>
              <p>
                <strong>From:</strong> {selectedMessage.from?.address}
              </p>
              <p>
                <strong>To:</strong>{" "}
                {selectedMessage.to
                  ?.map((t) => t.address)
                  .join(", ")}
              </p>
              <div
                style={{ marginTop: 12 }}
                dangerouslySetInnerHTML={{
                  __html:
                    (selectedMessage.html && selectedMessage.html[0]) ||
                    selectedMessage.text ||
                    "(No Content)",
                }}
              />
            </div>

            <div style={{ textAlign: "right", marginTop: 16 }}>
              <button onClick={() => setSelectedMessage(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}