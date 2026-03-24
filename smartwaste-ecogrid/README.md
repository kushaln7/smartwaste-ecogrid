# 🌿 EcoGrid — Smart Waste Management System
## Complete Beginner Setup Guide

---

## 📁 PROJECT STRUCTURE

```
smartwaste/
│
├── backend/                  ← Node.js server (the brain)
│   ├── server.js             ← Main server file (START HERE)
│   ├── package.json          ← Lists all dependencies
│   ├── database/
│   │   └── setup.js          ← Creates & seeds the SQLite database
│   └── routes/
│       ├── bins.js           ← API for smart bins
│       ├── routes.js         ← API for collection routes
│       ├── vehicles.js       ← API for vehicles
│       ├── alerts.js         ← API for alerts
│       └── stats.js          ← API for dashboard stats
│
└── frontend/
    └── public/
        └── index.html        ← The dashboard (opens in browser)
```

---

## ✅ STEP 1 — Install Node.js

1. Go to https://nodejs.org
2. Download the **LTS version** (left button)
3. Install it (keep clicking Next)
4. To verify, open a terminal and type:
   ```
   node --version
   ```
   You should see something like: `v20.11.0`

---

## ✅ STEP 2 — Open the project in VS Code

1. Open VS Code
2. Click **File → Open Folder**
3. Select the `smartwaste` folder
4. You'll see both `backend` and `frontend` folders in the sidebar

---

## ✅ STEP 3 — Install backend dependencies

1. In VS Code, open the terminal:
   - Press `` Ctrl + ` `` (backtick key, top-left of keyboard)
   - OR go to **Terminal → New Terminal**

2. Navigate into the backend folder:
   ```bash
   cd backend
   ```

3. Install all required packages:
   ```bash
   npm install
   ```
   ⏳ Wait for it to finish (you'll see a `node_modules` folder appear)

---

## ✅ STEP 4 — Start the backend server

Still in the terminal (inside the `backend` folder), run:

```bash
node server.js
```

You should see:
```
🌿 ─────────────────────────────────────────
🌿  EcoGrid Smart Waste Management System
🌿  Server running at http://localhost:3000
🌿  API available at http://localhost:3000/api
🌿 ─────────────────────────────────────────
✅ Database seeded successfully!
✅ Database ready at: .../waste.db
```

✅ **The backend is now running!**

---

## ✅ STEP 5 — Open the dashboard

**Option A (Recommended) — Use Live Server:**
1. Install the **Live Server** extension in VS Code
   - Click the Extensions icon (left sidebar, looks like 4 squares)
   - Search: `Live Server`
   - Click Install
2. In the Explorer panel, find `frontend/public/index.html`
3. Right-click it → **"Open with Live Server"**
4. Your browser opens at `http://127.0.0.1:5500`

**Option B — Direct file:**
1. In VS Code Explorer, right-click `frontend/public/index.html`
2. Click **"Reveal in File Explorer"**
3. Double-click `index.html`

---

## 🎮 USING THE DASHBOARD

### What you'll see:
- **Top stats** — Total bins, recycling rate, active vehicles, alerts
- **City Map** — Live sensor positions with color-coded status
- **Bin Status Panel** — Real-time fill levels of all smart bins
- **Weekly Chart** — Collection vs recycled waste over 7 days
- **Alerts Feed** — System alerts (click RESOLVE to dismiss)
- **Waste Segregation** — Donut chart by waste type
- **Route Schedule** — AI-optimized collection routes

### IoT Simulator (bottom of page):
This lets you simulate sensor data without real hardware!

1. **Update Fill Level:**
   - Select a bin from the dropdown
   - Enter a number 0–100 (fill percentage)
   - Click **"📡 UPDATE SENSOR"**
   - Watch the dashboard update!

2. **Mark as Collected:**
   - Select a bin
   - Click **"🚛 MARK COLLECTED"**
   - The bin resets to 0% and alerts are resolved

---

## 🔌 API ENDPOINTS

Your backend provides these URLs you can test in a browser:

| URL | What it does |
|-----|-------------|
| http://localhost:3000/api/health | Check if server is running |
| http://localhost:3000/api/bins | List all smart bins |
| http://localhost:3000/api/alerts | List active alerts |
| http://localhost:3000/api/routes | List collection routes |
| http://localhost:3000/api/vehicles | List vehicles |
| http://localhost:3000/api/stats | Dashboard summary stats |

---

## 🔄 DEVELOPMENT TIP — Auto-restart

Instead of stopping and restarting the server every time you edit a file,
use **nodemon** (already installed):

```bash
npm run dev
```

This automatically restarts whenever you save a file.

---

## ❌ TROUBLESHOOTING

**"Cannot connect to backend" on the dashboard:**
→ Make sure `node server.js` is running in the `backend` folder

**"npm: command not found":**
→ Node.js is not installed. Go to https://nodejs.org and install it

**"Port 3000 already in use":**
→ Another app is using port 3000. Edit `server.js`, change `3000` to `3001`
→ Also update `index.html` — change `localhost:3000` to `localhost:3001`

**Database errors:**
→ Delete the `backend/database/waste.db` file and restart the server
→ It will recreate the database fresh

---

## 🧰 TECH STACK

| Layer | Technology | Why |
|-------|-----------|-----|
| Backend | Node.js + Express | Fast, beginner-friendly JavaScript server |
| Database | SQLite (better-sqlite3) | No installation needed, file-based |
| Frontend | HTML + CSS + JavaScript | Pure, no frameworks needed |
| Real-time | Polling every 15s | Simple and reliable |

---

## 🚀 NEXT STEPS (When you're ready)

1. **Add user login** — Use `express-session` + password hashing
2. **Real WebSockets** — Use the `ws` package for instant push updates
3. **Deploy online** — Try Railway.app or Render.com (free)
4. **Mobile app** — Build with React Native using the same API
5. **Real IoT** — Connect Arduino/Raspberry Pi sensors via MQTT

---

Made with 💚 — EcoGrid Smart Waste Management System
