// routes/stats.js
const express = require('express');
const router = express.Router();
const Database = require('better-sqlite3');
const { DB_PATH } = require('../database/setup');
const getDb = () => new Database(DB_PATH);

// GET /api/stats — Dashboard summary
router.get('/', (req, res) => {
  try {
    const db = getDb();

    const totalBins     = db.prepare('SELECT COUNT(*) as c FROM bins').get().c;
    const criticalBins  = db.prepare("SELECT COUNT(*) as c FROM bins WHERE status='critical'").get().c;
    const warningBins   = db.prepare("SELECT COUNT(*) as c FROM bins WHERE status='warning'").get().c;
    const activeVehicles= db.prepare("SELECT COUNT(*) as c FROM vehicles WHERE status='active'").get().c;
    const todayStats    = db.prepare(`
      SELECT * FROM daily_stats WHERE date = date('now')
    `).get();
    const weekStats     = db.prepare(`
      SELECT * FROM daily_stats ORDER BY date DESC LIMIT 7
    `).all();
    const recyclingRate = db.prepare(`
      SELECT ROUND(AVG(CAST(recycled_kg AS REAL) / CAST(total_collected AS REAL) * 100), 1) as rate
      FROM daily_stats WHERE total_collected > 0
    `).get();

    db.close();

    res.json({
      success: true,
      data: {
        totalBins,
        criticalBins,
        warningBins,
        activeVehicles,
        todayStats,
        weekStats: weekStats.reverse(),
        recyclingRate: recyclingRate?.rate || 0
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/stats/segregation — Waste type breakdown
router.get('/segregation', (req, res) => {
  try {
    const db = getDb();
    const data = db.prepare(`
      SELECT waste_type, COUNT(*) as bin_count, AVG(fill_level) as avg_fill
      FROM bins
      GROUP BY waste_type
    `).all();
    db.close();
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
