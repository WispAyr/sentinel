"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.apiHealthWatcher = void 0;
const state_1 = require("../state");
const alert_manager_1 = require("../alert-manager");
const ENDPOINTS = [
    { name: 'POS Backend', url: 'http://10.10.10.238:3000/' },
    { name: 'SentryFlow', url: 'http://10.10.10.238:3890/health' },
    { name: 'Skynet Dashboard', url: 'http://localhost:3210/' },
    { name: 'Signage', url: 'http://172.81.61.36:3400/health' },
    { name: 'Protect Listener', url: 'http://10.10.10.238:3850/' },
];
exports.apiHealthWatcher = {
    name: 'api-health',
    intervalMs: 5 * 60 * 1000,
    async poll() {
        const prev = (0, state_1.getState)('api-health');
        const next = {};
        for (const ep of ENDPOINTS) {
            let up = false;
            try {
                const res = await fetch(ep.url, { signal: AbortSignal.timeout(10000) });
                up = res.ok;
            }
            catch { }
            next[ep.name] = { up, lastDown: up ? undefined : (prev[ep.name]?.lastDown || new Date().toISOString()) };
            if (prev[ep.name]?.up && !up) {
                (0, alert_manager_1.emitAlert)('api-health', 'critical', `${ep.name} is down`, `Endpoint ${ep.url} is not responding`);
            }
            else if (prev[ep.name] && !prev[ep.name].up && up) {
                (0, alert_manager_1.emitAlert)('api-health', 'info', `${ep.name} recovered`, `Endpoint ${ep.url} is back online`);
            }
        }
        (0, state_1.setState)('api-health', next);
    },
};
