import express from 'express';
import axios from 'axios';
import cors from 'cors';
import Redis from 'ioredis';
import faker from 'faker';
import crypto from 'crypto';
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

const app = express();
app.use(cors());
app.use(express.json());

// ---- Config ----
const BASE_URL = "https://api.mail.tm";
const REDIS_URL = process.env.REDIS_URL || "redis://127.0.0.1:6379";
const TTL_SECONDS = 48 * 60 * 60; // 48h
const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-in-production";

const redis = new Redis(REDIS_URL);

// Helper to build avatar URL
const avatarFor = (name) => `https://api.dicebear.com/6.x/avataaars/svg?seed=${encodeURIComponent(name)}`;

// Simple JWT generation (in production, use jsonwebtoken library)
function generateToken(userId) {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64');
  const payload = Buffer.from(JSON.stringify({ userId, exp: Date.now() + (7 * 24 * 60 * 60 * 1000) })).toString('base64');
  const signature = crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${payload}`).digest('base64');
  return `${header}.${payload}.${signature}`;
}

function verifyToken(token) {
  try {
    const [header, payload, signature] = token.split('.');
    const expectedSignature = crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${payload}`).digest('base64');
    if (signature !== expectedSignature) return null;
    const decoded = JSON.parse(Buffer.from(payload, 'base64').toString());
    if (decoded.exp < Date.now()) return null;
    return decoded;
  } catch {
    return null;
  }
}

// Middleware to check auth
function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: "No token provided" });
  const token = authHeader.replace('Bearer ', '');
  const decoded = verifyToken(token);
  if (!decoded) return res.status(401).json({ error: "Invalid or expired token" });
  req.userId = decoded.userId;
  next();
}

// ---- AUTH ROUTES ----

// Register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, name } = req.body;
    if (!email || !password || !name) {
      return res.status(400).json({ error: "Email, password, and name required" });
    }

    // Check if user exists
    const existingUser = await redis.get(`user:${email}`);
    if (existingUser) {
      return res.status(400).json({ error: "User already exists" });
    }

    // Hash password (simple hash, use bcrypt in production)
    const passwordHash = crypto.createHash('sha256').update(password).digest('hex');
    
    const userId = Date.now().toString();
    const user = {
      id: userId,
      email,
      name,
      passwordHash,
      createdAt: Date.now()
    };

    await redis.set(`user:${email}`, JSON.stringify(user));
    await redis.set(`userId:${userId}`, email);

    const token = generateToken(userId);
    res.json({ token, user: { id: userId, email, name } });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ error: "Registration failed" });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password required" });
    }

    const userData = await redis.get(`user:${email}`);
    if (!userData) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const user = JSON.parse(userData);
    const passwordHash = crypto.createHash('sha256').update(password).digest('hex');
    
    if (passwordHash !== user.passwordHash) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const token = generateToken(user.id);
    res.json({ token, user: { id: user.id, email: user.email, name: user.name } });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Login failed" });
  }
});

// Get current user
app.get('/api/auth/me', requireAuth, async (req, res) => {
  try {
    const email = await redis.get(`userId:${req.userId}`);
    if (!email) return res.status(404).json({ error: "User not found" });
    
    const userData = await redis.get(`user:${email}`);
    if (!userData) return res.status(404).json({ error: "User not found" });
    
    const user = JSON.parse(userData);
    res.json({ id: user.id, email: user.email, name: user.name });
  } catch (err) {
    res.status(500).json({ error: "Failed to get user" });
  }
});

// ---- PERSONA ROUTES (Updated to support user linking) ----

// Create Persona
app.post('/api/persona', async (req, res) => {
  try {
    const name = faker.name.findName();
    const avatar = avatarFor(name);

    // Get userId from auth header if provided
    let userId = null;
    const authHeader = req.headers.authorization;
    if (authHeader) {
      const token = authHeader.replace('Bearer ', '');
      const decoded = verifyToken(token);
      if (decoded) userId = decoded.userId;
    }

    // pick a domain
    const domains = await axios.get(`${BASE_URL}/domains`);
    const domain = domains.data['hydra:member']?.[0]?.domain;
    if (!domain) return res.status(500).json({ error: "No mail.tm domain available" });

    // create account
    const localPart = faker.internet.userName().toLowerCase().replace(/[^a-z0-9]/g, '');
    const address = `${localPart}@${domain}`;
    const password = faker.internet.password();

    await axios.post(`${BASE_URL}/accounts`, { address, password });
    const tokenRes = await axios.post(`${BASE_URL}/token`, { address, password });
    const token = tokenRes.data.token;

    const id = Date.now().toString();
    const createdAt = Date.now();
    const expiresAt = createdAt + (TTL_SECONDS * 1000);

    const persona = { id, name, avatar, email: address, token, createdAt, expiresAt, userId };

    await redis.set(`persona:${id}`, JSON.stringify(persona), 'EX', TTL_SECONDS);
    
    // If user is logged in, add to their persona list
    if (userId) {
      const userPersonasKey = `userPersonas:${userId}`;
      await redis.sadd(userPersonasKey, id);
    }

    res.json(persona);
  } catch (err) {
    console.error("Create persona error:", err.response?.data || err.message);
    res.status(500).json({ error: "Failed to create persona" });
  }
});

// Get user's personas
app.get('/api/user/personas', requireAuth, async (req, res) => {
  try {
    const personaIds = await redis.smembers(`userPersonas:${req.userId}`);
    const personas = [];
    
    for (const id of personaIds) {
      const raw = await redis.get(`persona:${id}`);
      if (raw) {
        personas.push(JSON.parse(raw));
      } else {
        // Clean up expired persona from set
        await redis.srem(`userPersonas:${req.userId}`, id);
      }
    }
    
    res.json(personas);
  } catch (err) {
    console.error("Get user personas error:", err);
    res.status(500).json({ error: "Failed to fetch personas" });
  }
});

// Get persona by id (for refresh)
app.get('/api/persona/:id', async (req, res) => {
  const raw = await redis.get(`persona:${req.params.id}`);
  if (!raw) return res.status(404).json({ error: "Persona not found (maybe expired)" });
  const persona = JSON.parse(raw);
  res.json(persona);
});

// List messages for persona
app.get('/api/messages/:id', async (req, res) => {
  const raw = await redis.get(`persona:${req.params.id}`);
  if (!raw) return res.status(404).json({ error: "Persona not found (maybe expired)" });
  const { token } = JSON.parse(raw);
  try {
    const msgRes = await axios.get(`${BASE_URL}/messages`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    res.json(msgRes.data['hydra:member']);
  } catch (err) {
    console.error("List messages error:", err.response?.data || err.message);
    res.status(500).json({ error: "Failed to fetch messages" });
  }
});

// Get one message by id
app.get('/api/messages/:id/:messageId', async (req, res) => {
  const raw = await redis.get(`persona:${req.params.id}`);
  if (!raw) return res.status(404).json({ error: "Persona not found (maybe expired)" });
  const { token } = JSON.parse(raw);
  try {
    const one = await axios.get(`${BASE_URL}/messages/${req.params.messageId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    res.json(one.data);
  } catch (err) {
    console.error("Get message error:", err.response?.data || err.message);
    res.status(500).json({ error: "Failed to fetch message" });
  }
});

// Delete persona
app.delete('/api/persona/:id', async (req, res) => {
  const key = `persona:${req.params.id}`;
  
  // Get persona to find userId
  const raw = await redis.get(key);
  if (raw) {
    const persona = JSON.parse(raw);
    if (persona.userId) {
      await redis.srem(`userPersonas:${persona.userId}`, req.params.id);
    }
  }
  
  const result = await redis.del(key);
  if (result === 1) {
    res.json({ success: true, message: "Persona deleted successfully" });
  } else {
    res.status(404).json({ success: false, message: "Persona not found or already expired" });
  }
});

// Get statistics
app.get('/api/stats', async (req, res) => {
  try {
    // Get all persona keys
    const keys = await redis.keys('persona:*');
    const personas = [];
    
    for (const key of keys) {
      const raw = await redis.get(key);
      if (raw) personas.push(JSON.parse(raw));
    }
    
    let totalMessages = 0;
    for (const p of personas) {
      try {
        const msgRes = await axios.get(`${BASE_URL}/messages`, {
          headers: { Authorization: `Bearer ${p.token}` }
        });
        totalMessages += msgRes.data['hydra:member'].length;
      } catch {}
    }
    
    res.json({
      totalPersonas: personas.length,
      totalMessages,
      activePersonas: personas.filter(p => p.expiresAt > Date.now()).length
    });
  } catch (err) {
    console.error("Stats error:", err);
    res.status(500).json({ error: "Failed to get stats" });
  }
});

app.listen(8080, () => console.log("Mail.tm Backend running on http://localhost:8080"));