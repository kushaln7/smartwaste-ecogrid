// database/setup.js
// This file creates all your tables and fills them with starter data

const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, 'waste.db');

function setupDatabase() {
  const db = new Database(DB_PATH);

  // Enable WAL mode for better performance
  db.pragma('journal_mode = WAL');

  // ─────────────────────────────────────────
  // CREATE TABLES
  // ─────────────────────────────────────────

  db.exec(`
    -- Smart bins table
    CREATE TABLE IF NOT EXISTS bins (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      sensor_id   TEXT UNIQUE NOT NULL,
      name        TEXT NOT NULL,
      location    TEXT NOT NULL,
      zone        TEXT NOT NULL,
      waste_type  TEXT NOT NULL,        -- organic, recyclable, mixed, hazardous
      fill_level  INTEGER DEFAULT 0,    -- 0 to 100 (percentage)
      capacity_kg REAL DEFAULT 50.0,
      lat         REAL,
      lng         REAL,
      status      TEXT DEFAULT 'ok',    -- ok, warning, critical, offline
      last_updated DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Collection vehicles
    CREATE TABLE IF NOT EXISTS vehicles (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      vehicle_no   TEXT UNIQUE NOT NULL,
      driver_name  TEXT NOT NULL,
      capacity_kg  REAL DEFAULT 2000,
      status       TEXT DEFAULT 'standby',  -- active, standby, maintenance
      current_zone TEXT,
      fuel_level   INTEGER DEFAULT 100
    );

    -- Collection routes
    CREATE TABLE IF NOT EXISTS routes (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      name        TEXT NOT NULL,
      vehicle_id  INTEGER,
      zones       TEXT NOT NULL,        -- comma-separated zone names
      bin_count   INTEGER DEFAULT 0,
      distance_km REAL DEFAULT 0,
      status      TEXT DEFAULT 'pending', -- pending, active, done, urgent
      scheduled_at DATETIME,
      completed_at DATETIME,
      FOREIGN KEY (vehicle_id) REFERENCES vehicles(id)
    );

    -- Alerts table
    CREATE TABLE IF NOT EXISTS alerts (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      type        TEXT NOT NULL,        -- critical, warning, info
      message     TEXT NOT NULL,
      bin_id      INTEGER,
      resolved    INTEGER DEFAULT 0,    -- 0=no, 1=yes
      created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (bin_id) REFERENCES bins(id)
    );

    -- Collection history (log of each collection)
    CREATE TABLE IF NOT EXISTS collections (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      bin_id       INTEGER NOT NULL,
      vehicle_id   INTEGER,
      weight_kg    REAL,
      collected_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (bin_id) REFERENCES bins(id),
      FOREIGN KEY (vehicle_id) REFERENCES vehicles(id)
    );

    -- Daily stats summary
    CREATE TABLE IF NOT EXISTS daily_stats (
      id              INTEGER PRIMARY KEY AUTOINCREMENT,
      date            TEXT UNIQUE NOT NULL,
      total_collected REAL DEFAULT 0,
      recycled_kg     REAL DEFAULT 0,
      organic_kg      REAL DEFAULT 0,
      hazardous_kg    REAL DEFAULT 0,
      residual_kg     REAL DEFAULT 0,
      co2_saved       REAL DEFAULT 0,
      overflow_prevented INTEGER DEFAULT 0
    );
  `);

  // ─────────────────────────────────────────
  // SEED DATA (only insert if tables are empty)
  // ─────────────────────────────────────────

  const binCount = db.prepare('SELECT COUNT(*) as c FROM bins').get().c;

  if (binCount === 0) {
    console.log('🌱 Seeding database with starter data...');

    // Insert Bins
    const insertBin = db.prepare(`
      INSERT INTO bins (sensor_id, name, location, zone, waste_type, fill_level, lat, lng, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const bins = [
      ['#0042', 'Market Square Bin A',    'Market Square, Zone A',     'Zone A', 'mixed',      97, 15.3647, 75.1240, 'critical'],
      ['#0017', 'Central Park Gate',      'Central Park Entrance',      'Zone B', 'recyclable', 91, 15.3680, 75.1280, 'critical'],
      ['#0031', 'Nehru Road Bus Stop',    'Nehru Road, Stop 4',        'Zone C', 'organic',    78, 15.3620, 75.1200, 'warning'],
      ['#0056', 'Railway Station East',   'KSR Railway Station',        'Zone D', 'mixed',      74, 15.3590, 75.1350, 'warning'],
      ['#0023', 'Sector 7 Residential',   'Sector 7, Block C',          'Zone E', 'recyclable', 38, 15.3700, 75.1150, 'ok'],
      ['#0061', 'Tech Park West',         'Hubli Tech Park, Gate 2',    'Zone F', 'organic',    22, 15.3750, 75.1400, 'ok'],
      ['#0008', 'Vidyanagar Cross',       'Vidyanagar Main Cross',      'Zone A', 'mixed',      65, 15.3660, 75.1260, 'warning'],
      ['#0034', 'Old Town Market',        'Old Town, Bazaar Road',      'Zone B', 'organic',    55, 15.3610, 75.1300, 'ok'],
      ['#0049', 'Hospital Road Bin',      'Near City Hospital',         'Zone C', 'hazardous',  44, 15.3630, 75.1220, 'ok'],
      ['#0072', 'Gokul Road Bin',         'Gokul Road, Near Park',      'Zone D', 'recyclable', 33, 15.3580, 75.1370, 'ok'],
    ];

    bins.forEach(b => insertBin.run(...b));

    // Insert Vehicles
    const insertVehicle = db.prepare(`
      INSERT INTO vehicles (vehicle_no, driver_name, capacity_kg, status, current_zone, fuel_level)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const vehicles = [
      ['KA-25-C-2341', 'Ravi Kumar',    2000, 'active',  'Zone A', 85],
      ['KA-25-C-4482', 'Suresh Naik',   2000, 'active',  'Zone B', 72],
      ['KA-25-C-0119', 'Mohan Patil',   1500, 'active',  'Zone C', 91],
      ['KA-25-C-8833', 'Ajay Desai',    2000, 'standby', null,     100],
      ['KA-25-C-5560', 'Vinod Rao',     1500, 'standby', null,     100],
      ['KA-25-C-3371', 'Prasad Hegde',  2000, 'standby', null,     68],
    ];

    vehicles.forEach(v => insertVehicle.run(...v));

    // Insert Routes
    const insertRoute = db.prepare(`
      INSERT INTO routes (name, vehicle_id, zones, bin_count, distance_km, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    insertRoute.run('Route Alpha',    1, 'Zone A, Zone B',    14, 18.4, 'done');
    insertRoute.run('Route Beta',     2, 'Zone C, Zone D',    11, 12.1, 'active');
    insertRoute.run('Route Gamma',    3, 'Zone E, Zone F',     9, 10.8, 'active');
    insertRoute.run('Route Delta',    4, 'Zone G, Zone H',    16, 22.7, 'pending');
    insertRoute.run('Route Epsilon',  5, 'Zone I, Zone J',     8,  9.3, 'pending');
    insertRoute.run('Emergency Run',  6, 'Zone A (Priority)',  3,  5.2, 'urgent');

    // Insert Alerts
    const insertAlert = db.prepare(`
      INSERT INTO alerts (type, message, bin_id) VALUES (?, ?, ?)
    `);

    insertAlert.run('critical', 'Bin #0042 at Market Square is 97% full — dispatch required immediately', 1);
    insertAlert.run('critical', 'Illegal dumping detected near Zone B via CV sensor', null);
    insertAlert.run('warning',  'Sensor #0031 battery at 12% — replacement scheduled', 3);
    insertAlert.run('info',     'Route Alpha completed. 14 bins emptied, 2.3T collected', null);

    // Insert Daily Stats (last 7 days)
    const insertStats = db.prepare(`
      INSERT INTO daily_stats (date, total_collected, recycled_kg, organic_kg, hazardous_kg, residual_kg, co2_saved, overflow_prevented)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const today = new Date();
    const statsData = [
      [3600, 2448, 1368, 396, 792, 1.2, 2],
      [4250, 2890, 1615, 467, 935, 1.5, 3],
      [3400, 2312, 1292, 374, 748, 1.1, 1],
      [4500, 3060, 1710, 495, 990, 1.7, 4],
      [3900, 2652, 1482, 429, 858, 1.4, 2],
      [2750, 1870, 1045, 302, 605, 0.9, 1],
      [3100, 2108, 1178, 341, 682, 1.1, 2],
    ];

    statsData.forEach((row, i) => {
      const d = new Date(today);
      d.setDate(d.getDate() - (6 - i));
      const dateStr = d.toISOString().split('T')[0];
      insertStats.run(dateStr, ...row);
    });

    console.log('✅ Database seeded successfully!');
  }

  db.close();
  console.log('✅ Database ready at:', DB_PATH);
}

module.exports = { setupDatabase, DB_PATH };
