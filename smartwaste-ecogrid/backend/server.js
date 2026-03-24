// server.js — Main backend server
// This is the entry point for the entire backend

const express = require('express');
const cors = require('cors');
const path = require('path');
const { setupDatabase } = require('./database/setup');

// ── Setup database first ──────────────────
setupDatabase();

// ── Create Express app ────────────────────
const app = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ────────────────────────────
app.use(cors());                          // Allow frontend to call this API
app.use(express.json());                  // Parse JSON request bodies
app.use(express.static(path.join(__dirname, '../frontend/public'))); // Serve frontend files

// ── API Routes ────────────────────────────
app.use('/api/bins',     require('./routes/bins'));
app.use('/api/routes',   require('./routes/routes'));
app.use('/api/vehicles', require('./routes/vehicles'));
app.use('/api/alerts',   require('./routes/alerts'));
app.use('/api/stats',    require('./routes/stats'));

// ── Health check ──────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: '🌿 EcoGrid Smart Waste API is running',
    timestamp: new Date().toISOString()
  });
});

// ── Serve frontend for all other routes ───
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/public/index.html'));
});

// ── Start server ──────────────────────────
app.listen(PORT, () => {
  console.log('');
  console.log('🌿 ─────────────────────────────────────────');
  console.log(`🌿  EcoGrid Smart Waste Management System`);
  console.log(`🌿  Server running at http://localhost:${PORT}`);
  console.log(`🌿  API available at http://localhost:${PORT}/api`);
  console.log('🌿 ─────────────────────────────────────────');
  console.log('');
});
