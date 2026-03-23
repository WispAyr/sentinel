"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.pm2Watcher = void 0;
const child_process_1 = require("child_process");
const state_1 = require("../state");
const alert_manager_1 = require("../alert-manager");
exports.pm2Watcher = {
    name: 'pm2',
    intervalMs: 60 * 1000,
    async poll() {
        try {
            const raw = (0, child_process_1.execSync)('pm2 jlist', { encoding: 'utf-8', timeout: 10000 });
            const procs = JSON.parse(raw);
            const prev = (0, state_1.getState)('pm2');
            const next = {};
            let totalMemory = 0;
            for (const p of procs) {
                const name = p.name;
                const status = p.pm2_env?.status || 'unknown';
                const restarts = p.pm2_env?.restart_time || 0;
                const memory = p.monit?.memory || 0;
                totalMemory += memory;
                next[name] = { status, restarts, memory, checkedAt: new Date().toISOString() };
                if (prev[name]) {
                    // Crash detection
                    if ((status === 'errored' || status === 'stopped') && prev[name].status === 'online') {
                        (0, alert_manager_1.emitAlert)('pm2', 'critical', `${name} crashed`, `PM2 process '${name}' changed from online to ${status}`);
                    }
                    // Restart storm
                    const restartDelta = restarts - prev[name].restarts;
                    if (restartDelta > 3) {
                        (0, alert_manager_1.emitAlert)('pm2', 'warning', `${name} restart storm`, `${name} restarted ${restartDelta} times since last check`);
                    }
                }
            }
            // Total memory check (1.5GB)
            if (totalMemory > 1.5 * 1024 * 1024 * 1024) {
                const mb = Math.round(totalMemory / 1024 / 1024);
                (0, alert_manager_1.emitAlert)('pm2', 'warning', 'High PM2 memory usage', `Total PM2 memory: ${mb}MB (>1.5GB)`);
            }
            (0, state_1.setState)('pm2', next);
        }
        catch (err) {
            console.error(`[pm2] poll error: ${err.message}`);
        }
    },
};
