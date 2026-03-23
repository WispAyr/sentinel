# Sentinel

Lightweight infrastructure watcher daemon for Skynet. Monitors ZeroTier members, PM2 processes, camera streams, disk space, and API health — writes alerts to `/Users/noc/clawd/data/sentinel-alerts.json` for Skynet's heartbeat to pick up.

## Watchers

| Watcher | Interval | Monitors |
|---------|----------|----------|
| ZeroTier | 5 min | Member online/offline state changes |
| PM2 | 60 sec | Process crashes, restart storms, memory |
| Cameras | 5 min | go2rtc stream health on Delta |
| Disk | 10 min | Mount points >85% full |
| API Health | 5 min | POS, SentryFlow, Dashboard, Signage |

## Setup

```bash
cd /Users/noc/operations/sentinel
npm install
npm run build
pm2 start ecosystem.config.js
pm2 save
```

## Alert Format

Alerts written to `/Users/noc/clawd/data/sentinel-alerts.json`:

```json
{
  "alerts": [{ "id": "uuid", "watcher": "zerotier", "severity": "info", "title": "...", "message": "...", "timestamp": "...", "acknowledged": false }],
  "lastCheck": "2026-02-21T14:45:00Z"
}
```

Severities: `info`, `warning`, `critical`

## State

Watcher state persisted to `data/sentinel-state.json` — survives restarts so it knows previous states and only alerts on changes.
