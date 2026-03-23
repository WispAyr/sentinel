"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.diskWatcher = void 0;
const child_process_1 = require("child_process");
const state_1 = require("../state");
const alert_manager_1 = require("../alert-manager");
const THRESHOLD = 85;
exports.diskWatcher = {
    name: 'disk',
    intervalMs: 10 * 60 * 1000,
    async poll() {
        try {
            const raw = (0, child_process_1.execSync)('df -h', { encoding: 'utf-8', timeout: 5000 });
            const lines = raw.trim().split('\n').slice(1);
            const alerted = (0, state_1.getState)('disk')?.alerted || {};
            const nextAlerted = {};
            for (const line of lines) {
                const parts = line.split(/\s+/);
                if (parts.length < 6)
                    continue;
                const usage = parseInt(parts[4]);
                const mount = parts[5];
                if (isNaN(usage))
                    continue;
                // Only care about real mount points starting with /
                if (!mount.startsWith('/'))
                    continue;
                // Skip snapshot/virtual mounts
                if (mount.includes('/snapshot') || mount.includes('/TimeMachine'))
                    continue;
                if (usage >= THRESHOLD) {
                    nextAlerted[mount] = true;
                    if (!alerted[mount]) {
                        (0, alert_manager_1.emitAlert)('disk', usage >= 95 ? 'critical' : 'warning', `Disk ${mount} at ${usage}%`, `Mount '${mount}' is ${usage}% full`);
                    }
                }
            }
            (0, state_1.setState)('disk', { alerted: nextAlerted });
        }
        catch (err) {
            console.error(`[disk] poll error: ${err.message}`);
        }
    },
};
