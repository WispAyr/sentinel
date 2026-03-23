"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cameraWatcher = void 0;
const state_1 = require("../state");
const alert_manager_1 = require("../alert-manager");
const STREAMS_URL = 'http://10.10.10.238:1984/api/streams';
exports.cameraWatcher = {
    name: 'cameras',
    intervalMs: 5 * 60 * 1000,
    async poll() {
        try {
            const res = await fetch(STREAMS_URL, { signal: AbortSignal.timeout(10000) });
            if (!res.ok) {
                (0, alert_manager_1.emitAlert)('cameras', 'warning', 'go2rtc API error', `Status ${res.status}`);
                return;
            }
            const streams = await res.json();
            const prev = (0, state_1.getState)('cameras');
            const next = {};
            for (const [name, info] of Object.entries(streams)) {
                const hasProducers = Array.isArray(info?.producers) && info.producers.length > 0;
                next[name] = { active: hasProducers };
                if (prev[name]?.active && !hasProducers) {
                    (0, alert_manager_1.emitAlert)('cameras', 'warning', `Stream ${name} inactive`, `Camera stream '${name}' lost all producers`);
                }
            }
            (0, state_1.setState)('cameras', next);
        }
        catch (err) {
            console.error(`[cameras] poll error: ${err.message}`);
        }
    },
};
