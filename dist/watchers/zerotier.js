"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.zerotierWatcher = void 0;
const state_1 = require("../state");
const alert_manager_1 = require("../alert-manager");
const API_URL = 'https://api.zerotier.com/api/v1/network/b15644912edba5c9/member';
const API_TOKEN = '0XQLXKMBCgrQLjyt1tcrVUTw9FYTKm73';
exports.zerotierWatcher = {
    name: 'zerotier',
    intervalMs: 5 * 60 * 1000,
    async poll() {
        try {
            const res = await fetch(API_URL, {
                headers: { Authorization: `bearer ${API_TOKEN}` },
            });
            if (!res.ok) {
                (0, alert_manager_1.emitAlert)('zerotier', 'warning', 'ZeroTier API error', `Status ${res.status}`);
                return;
            }
            const members = await res.json();
            const prev = (0, state_1.getState)('zerotier');
            const next = {};
            for (const m of members) {
                const id = m.nodeId;
                const name = m.name || m.description || id;
                const online = m.online === true;
                const ip = m.config?.ipAssignments?.[0] || 'no-ip';
                next[id] = { name, online, ip, lastSeen: online ? new Date().toISOString() : (prev[id]?.lastSeen || 'unknown') };
                if (prev[id]) {
                    if (!prev[id].online && online) {
                        (0, alert_manager_1.emitAlert)('zerotier', 'info', `${name} came online`, `ZeroTier member '${name}' (${ip}) is now online`);
                    }
                    else if (prev[id].online && !online) {
                        (0, alert_manager_1.emitAlert)('zerotier', 'warning', `${name} went offline`, `ZeroTier member '${name}' (${ip}) went offline`);
                    }
                }
            }
            (0, state_1.setState)('zerotier', next);
        }
        catch (err) {
            console.error(`[zerotier] poll error: ${err.message}`);
        }
    },
};
