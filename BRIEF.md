# Sentinel — Real-Time Retail Intelligence Network

## What Is This?
A ShopWatch-style web app for local retailers in a town. Members join the network and can instantly share and receive real-time alerts about shoplifting, crime, and antisocial behaviour happening in their area.

## Live URL
`https://sentinel.local-connect.uk`

## Core Concept
- Local retailers sign up and join their town's Sentinel network
- When an incident happens, a retailer can fire off an alert in seconds (shoplifter description, photo, direction of travel, type of incident)
- Every other retailer on the network gets the alert instantly
- Simple, fast, mobile-first — a shop worker behind a counter needs to do this in 10 seconds flat

## Tech Stack
- **Frontend:** React + Vite + Tailwind CSS (single page app)
- **Backend:** Node.js + Express
- **Database:** SQLite with better-sqlite3
- **Real-time:** WebSocket (ws) for instant alert push
- **Auth:** Simple PIN/code per retailer (no complex login — speed matters)
- **Port:** 3940

## Features

### Must Have (MVP)
1. **Quick Alert** — The star of the show. Big button, tap it, fill in minimal info:
   - Incident type: Shoplifting / Theft / Antisocial Behaviour / Suspicious Person / Other
   - Quick description (free text, short)
   - Optional photo (camera capture on mobile)
   - Direction of travel (optional)
   - Severity: Low / Medium / High / Critical
   - Auto-fills: timestamp, reporting store name, location
   
2. **Live Feed** — Real-time scrolling feed of alerts from all network members
   - Color-coded by severity
   - Shows store name, time, incident type, description
   - Photo thumbnails if attached
   - Sound/vibration notification for new alerts
   - "Active" vs "Resolved" status

3. **Store Registration** — Admin adds stores to the network
   - Store name, address, contact name, phone
   - Unique 4-digit PIN for quick auth
   - Active/inactive status

4. **Admin Dashboard**
   - View all stores
   - View all incidents with filters
   - Stats: incidents today/week/month, by type, by store
   - Export incident log

5. **Alert Detail View**
   - Full incident details
   - Updates/comments thread (other stores can add info: "spotted heading toward High Street")
   - Mark as resolved
   - Timeline of updates

### Design Requirements
- **DARK THEME** — professional, serious, command-center feel
- **Mobile-first** — this is used on phones behind counters
- **RED for critical alerts** — unmistakable urgency
- **Amber for warnings, green for resolved**
- Think: police dispatch meets modern app
- Big touch targets — gloved hands, rushing staff
- Subtle animations that convey urgency without being annoying
- The feed should feel ALIVE — real-time updates sliding in
- Brand color: electric blue (#3B82F6) as accent against dark
- Logo/header: "SENTINEL" in bold, clean, authoritative type

### Nice Design Touches
- Pulsing dot for "live" status
- Alert cards that slide in from the top
- Severity gradient on cards (subtle left border color)
- Timestamp as relative ("2 min ago") 
- Map pin icon next to store name
- Shield icon in branding
- Sound toggle in header
- Connection status indicator (WebSocket health)

## File Structure
```
sentinel/
├── client/
│   ├── index.html
│   ├── src/
│   │   ├── main.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   ├── pages/
│   │   │   ├── LiveFeed.jsx        (main alert feed)
│   │   │   ├── QuickAlert.jsx      (report incident)  
│   │   │   ├── AlertDetail.jsx     (single alert view)
│   │   │   ├── AdminDashboard.jsx  (stats + management)
│   │   │   ├── StoreManagement.jsx (add/edit stores)
│   │   │   └── LoginPage.jsx       (PIN entry)
│   │   ├── components/
│   │   │   ├── AlertCard.jsx
│   │   │   ├── LiveIndicator.jsx
│   │   │   ├── SeverityBadge.jsx
│   │   │   └── Header.jsx
│   │   └── lib/
│   │       ├── api.js
│   │       └── ws.js
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
├── server/
│   ├── src/
│   │   ├── index.js
│   │   ├── db.js
│   │   ├── routes/
│   │   │   ├── alerts.js
│   │   │   ├── stores.js
│   │   │   └── admin.js
│   │   ├── middleware/
│   │   │   └── auth.js
│   │   └── ws.js
│   ├── data/           (SQLite DB lives here)
│   └── package.json
├── package.json
├── BRIEF.md
└── README.md
```

## Database Schema

### stores
- id, name, address, contact_name, contact_phone, pin (4-digit), role (store|admin), active, created_at

### alerts
- id, store_id, type (shoplifting|theft|antisocial|suspicious|other), severity (low|medium|high|critical), description, direction, photo_path, status (active|resolved|false_alarm), resolved_at, resolved_by, created_at

### alert_updates  
- id, alert_id, store_id, message, created_at

## API Endpoints

### Auth
- POST /api/auth/login — { pin } → { token, store }

### Alerts
- GET /api/alerts — list alerts (with filters: type, severity, status, date range)
- POST /api/alerts — create alert (multipart for photo)
- GET /api/alerts/:id — single alert with updates
- PATCH /api/alerts/:id — update status (resolve, false alarm)
- POST /api/alerts/:id/updates — add update/comment

### Stores (admin only)
- GET /api/stores — list stores
- POST /api/stores — create store
- PATCH /api/stores/:id — update store
- DELETE /api/stores/:id — deactivate store

### Admin
- GET /api/admin/stats — dashboard stats

### WebSocket
- ws://host:3940/ws?token=xxx — real-time alert stream
  - Server pushes: new_alert, alert_update, alert_resolved
  - Client sends: ping (keepalive)

## Deployment Notes
- Will be deployed to VPS 172.81.61.36
- PM2 process name: `sentinel`
- Nginx: sentinel.local-connect.uk → localhost:3940
- Build: `cd client && npm run build` → client/dist served by Express
- Uploads: server/data/uploads/ for photos

## Key UX Flows

### Reporting an incident (must be < 10 seconds)
1. Tap "ALERT" button (always visible, bottom of screen)
2. Select incident type (big icon buttons)
3. Type quick description
4. Optional: snap photo
5. Hit SEND
6. Alert goes live to all stores instantly

### Receiving an alert
1. Phone buzzes/sounds
2. Alert card slides into feed with severity color
3. Tap for details
4. Can add update ("I see them on Main Street")
5. Can mark resolved if situation handled

## Default Admin
- PIN: 9999
- Store name: "Sentinel Admin"
- Role: admin
