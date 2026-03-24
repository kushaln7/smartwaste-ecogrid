// routes/vehicles.js
const express = require('express');
const router = express.Router();
const Database = require('better-sqlite3');
const { DB_PATH } = require('../database/setup');
const getDb = () => new Database(DB_PATH);

// GET /api/vehicles
router.get('/', (req, res) => {
  try {
    const db = getDb();
    const vehicles = db.prepare('SELECT * FROM vehicles ORDER BY status').all();
    db.close();
    res.json({ success: true, data: vehicles });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// PUT /api/vehicles/:id/status
router.put('/:id/status', (req, res) => {
  try {
    const { status, current_zone } = req.body;
    const db = getDb();
    db.prepare('UPDATE vehicles SET status = ?, current_zone = ? WHERE id = ?')
      .run(status, current_zone || null, req.params.id);
    db.close();
    res.json({ success: true, message: 'Vehicle updated' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
