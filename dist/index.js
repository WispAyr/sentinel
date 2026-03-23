"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const state_1 = require("./state");
const zerotier_1 = require("./watchers/zerotier");
const pm2_1 = require("./watchers/pm2");
const cameras_1 = require("./watchers/cameras");
const disk_1 = require("./watchers/disk");
const api_health_1 = require("./watchers/api-health");
const watchers = [
    zerotier_1.zerotierWatcher,
    pm2_1.pm2Watcher,
    cameras_1.cameraWatcher,
    disk_1.diskWatcher,
    api_health_1.apiHealthWatcher,
];
async function runWatcher(w) {
    try {
        await w.poll();
    }
    catch (err) {
        console.error(`[${w.name}] unhandled error: ${err.message}`);
    }
}
async function main() {
    console.log('[sentinel] Starting up...');
    (0, state_1.loadState)();
    // Initial poll all watchers
    console.log('[sentinel] Running initial polls...');
    for (const w of watchers) {
        await runWatcher(w);
    }
    console.log('[sentinel] Initial polls complete. Starting intervals.');
    // Schedule each watcher on its interval
    for (const w of watchers) {
        setInterval(() => runWatcher(w), w.intervalMs);
        console.log(`[sentinel] ${w.name}: every ${w.intervalMs / 1000}s`);
    }
}
main().catch((err) => {
    console.error('[sentinel] Fatal:', err);
    process.exit(1);
});
