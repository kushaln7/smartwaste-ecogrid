// routes/bins.js
// All API endpoints related to smart bins

const express = require('express');
const router = express.Router();
const Database = require('better-sqlite3');
const { DB_PATH } = require('../database/setup');

// Helper to open DB
const getDb = () => new Database(DB_PATH);

// ─────────────────────────────────────────
// GET /api/bins — Get all bins
// ─────────────────────────────────────────
router.get('/', (req, res) => {
  try {
    const db = getDb();
    const bins = db.prepare('SELECT * FROM bins ORDER BY fill_level DESC').all();
    db.close();
    res.json({ success: true, data: bins });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─────────────────────────────────────────
// GET /api/bins/:id — Get single bin
// ─────────────────────────────────────────
router.get('/:id', (req, res) => {
  try {
    const db = getDb();
    const bin = db.prepare('SELECT * FROM bins WHERE id = ?').get(req.params.id);
    db.close();
    if (!bin) return res.status(404).json({ success: false, error: 'Bin not found' });
    res.json({ success: true, data: bin });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─────────────────────────────────────────
// PUT /api/bins/:id/fill — Update fill level (simulates IoT sensor)
// ─────────────────────────────────────────
router.put('/:id/fill', (req, res) => {
  try {
    const { fill_level } = req.body;
    if (fill_level === undefined) {
      return res.status(400).json({ success: false, error: 'fill_level is required' });
    }

    const level = parseInt(fill_level);
    if (level < 0 || level > 100) {
      return res.status(400).json({ success: false, error: 'fill_level must be 0–100' });
    }

    // Determine status based on level
    let status = 'ok';
    if (level >= 90) status = 'critical';
    else if (level >= 70) status = 'warning';

    const db = getDb();
    const result = db.prepare(`
      UPDATE bins
      SET fill_level = ?, status = ?, last_updated = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(level, status, req.params.id);

    // Auto-create alert if critical
    if (status === 'critical') {
      const bin = db.prepare('SELECT * FROM bins WHERE id = ?').get(req.params.id);
      const existing = db.prepare(`
        SELECT id FROM alerts WHERE bin_id = ? AND resolved = 0 AND type = 'critical'
      `).get(req.params.id);

      if (!existing && bin) {
        db.prepare(`
          INSERT INTO alerts (type, message, bin_id)
          VALUES ('critical', ?, ?)
        `).run(`Bin ${bin.sensor_id} at ${bin.location} is ${level}% full — dispatch required`, req.params.id);
      }
    }

    db.close();

    if (result.changes === 0) {
      return res.status(404).json({ success: false, error: 'Bin not found' });
    }

    res.json({ success: true, message: `Fill level updated to ${level}%`, status });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─────────────────────────────────────────
// POST /api/bins/:id/collect — Mark bin as collected (resets fill to 0)
// ─────────────────────────────────────────
router.post('/:id/collect', (req, res) => {
  try {
    const { vehicle_id, weight_kg } = req.body;
    const db = getDb();

    const bin = db.prepare('SELECT * FROM bins WHERE id = ?').get(req.params.id);
    if (!bin) {
      db.close();
      return res.status(404).json({ success: false, error: 'Bin not found' });
    }

    // Reset fill level
    db.prepare(`
      UPDATE bins SET fill_level = 0, status = 'ok', last_updated = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(req.params.id);

    // Log collection
    db.prepare(`
      INSERT INTO collections (bin_id, vehicle_id, weight_kg)
      VALUES (?, ?, ?)
    `).run(req.params.id, vehicle_id || null, weight_kg || null);

    // Resolve any open critical alerts for this bin
    db.prepare(`
      UPDATE alerts SET resolved = 1 WHERE bin_id = ? AND resolved = 0
    `).run(req.params.id);

    db.close();
    res.json({ success: true, message: `Bin ${bin.sensor_id} marked as collected` });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ─────────────────────────────────────────
// GET /api/bins/zone/:zone — Get bins by zone
// ─────────────────────────────────────────
router.get('/zone/:zone', (req, res) => {
  try {
    const db = getDb();
    const bins = db.prepare('SELECT * FROM bins WHERE zone = ? ORDER BY fill_level DESC').all(req.params.zone);
    db.close();
    res.json({ success: true, data: bins });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
