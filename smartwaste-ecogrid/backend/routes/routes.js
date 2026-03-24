// routes/routes.js — Collection Routes API
const express = require('express');
const router = express.Router();
const Database = require('better-sqlite3');
const { DB_PATH } = require('../database/setup');
const getDb = () => new Database(DB_PATH);

// GET /api/routes — All routes
router.get('/', (req, res) => {
  try {
    const db = getDb();
    const routes = db.prepare(`
      SELECT r.*, v.vehicle_no, v.driver_name
      FROM routes r
      LEFT JOIN vehicles v ON r.vehicle_id = v.id
      ORDER BY r.id
    `).all();
    db.close();
    res.json({ success: true, data: routes });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PUT /api/routes/:id/status — Update route status
router.put('/:id/status', (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ['pending', 'active', 'done', 'urgent'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ success: false, error: 'Invalid status' });
    }
    const db = getDb();
    const extra = status === 'done' ? ', completed_at = CURRENT_TIMESTAMP' : '';
    db.prepare(`UPDATE routes SET status = ? ${extra} WHERE id = ?`).run(status, req.params.id);
    db.close();
    res.json({ success: true, message: `Route status updated to ${status}` });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
