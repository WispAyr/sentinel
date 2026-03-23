"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.emitAlert = emitAlert;
exports.loadAlertFile = loadAlertFile;
const fs_1 = require("fs");
const crypto_1 = require("crypto");
const path_1 = require("path");
const ALERT_PATH = '/Users/noc/clawd/data/sentinel-alerts.json';
const MAX_ALERTS = 100;
function emitAlert(watcher, severity, title, message) {
    const file = loadAlertFile();
    const alert = {
        id: (0, crypto_1.randomUUID)(),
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
function loadAlertFile() {
    try {
        if ((0, fs_1.existsSync)(ALERT_PATH)) {
            return JSON.parse((0, fs_1.readFileSync)(ALERT_PATH, 'utf-8'));
        }
    }
    catch { }
    return { alerts: [], lastCheck: new Date().toISOString() };
}
function saveAlertFile(file) {
    const dir = (0, path_1.dirname)(ALERT_PATH);
    if (!(0, fs_1.existsSync)(dir))
        (0, fs_1.mkdirSync)(dir, { recursive: true });
    (0, fs_1.writeFileSync)(ALERT_PATH, JSON.stringify(file, null, 2));
}
