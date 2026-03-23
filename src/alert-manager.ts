import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { randomUUID } from 'crypto';
import { dirname } from 'path';
import { Alert, AlertFile } from './types';

const ALERT_PATH = '/Users/noc/clawd/data/sentinel-alerts.json';
const MAX_ALERTS = 100;

export function emitAlert(watcher: string, severity: Alert['severity'], title: string, message: string): void {
  const file = loadAlertFile();
  const alert: Alert = {
    id: randomUUID(),
    watcher,
    severity,
    title,
    message,
    timestamp: new Date().toISOString(),
    acknowledged: false,
  };
  file.alerts.unshift(alert);
  // Keep only unacknowledged + last MAX_ALERTS
  file.alerts = file.alerts.slice(0, MAX_ALERTS);
  file.lastCheck = new Date().toISOString();
  saveAlertFile(file);
  console.log(`[ALERT][${severity}][${watcher}] ${title}`);
}

export function loadAlertFile(): AlertFile {
  try {
    if (existsSync(ALERT_PATH)) {
      return JSON.parse(readFileSync(ALERT_PATH, 'utf-8'));
    }
  } catch {}
  return { alerts: [], lastCheck: new Date().toISOString() };
}

function saveAlertFile(file: AlertFile): void {
  const dir = dirname(ALERT_PATH);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  writeFileSync(ALERT_PATH, JSON.stringify(file, null, 2));
}
