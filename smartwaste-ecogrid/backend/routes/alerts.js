// routes/alerts.js
const express = require('express');
const router = express.Router();
const Database = require('better-sqlite3');
const { DB_PATH } = require('../database/setup');
const getDb = () => new Database(DB_PATH);

// GET /api/alerts — All unresolved alerts
router.get('/', (req, res) => {
  try {
    const db = getDb();
    const alerts = db.prepare(`
      SELECT a.*, b.sensor_id, b.location
      FROM alerts a
      LEFT JOIN bins b ON a.bin_id = b.id
      WHERE a.resolved = 0
      ORDER BY a.created_at DESC
    `).all();
    db.close();
    res.json({ success: true, data: alerts });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PUT /api/alerts/:id/resolve
router.put('/:id/resolve', (req, res) => {
  try {
    const db = getDb();
    db.prepare('UPDATE alerts SET resolved = 1 WHERE id = ?').run(req.params.id);
    db.close();
    res.json({ success: true, message: 'Alert resolved' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
