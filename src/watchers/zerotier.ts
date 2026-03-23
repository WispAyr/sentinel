import { Watcher } from '../types';
import { getState, setState } from '../state';
import { emitAlert } from '../alert-manager';

const API_URL = 'https://api.zerotier.com/api/v1/network/b15644912edba5c9/member';
const API_TOKEN = '0XQLXKMBCgrQLjyt1tcrVUTw9FYTKm73';

interface MemberState {
  [memberId: string]: { name: string; online: boolean; ip: string; lastSeen: string };
}

export const zerotierWatcher: Watcher = {
  name: 'zerotier',
  intervalMs: 5 * 60 * 1000,

  async poll() {
    try {
      const res = await fetch(API_URL, {
        headers: { Authorization: `bearer ${API_TOKEN}` },
      });
      if (!res.ok) {
        emitAlert('zerotier', 'warning', 'ZeroTier API error', `Status ${res.status}`);
        return;
      }
      const members: any[] = await res.json() as any[];
      const prev: MemberState = getState('zerotier');
      const next: MemberState = {};

      for (const m of members) {
        const id = m.nodeId;
        const name = m.name || m.description || id;
        const online = m.online === true;
        const ip = m.config?.ipAssignments?.[0] || 'no-ip';

        next[id] = { name, online, ip, lastSeen: online ? new Date().toISOString() : (prev[id]?.lastSeen || 'unknown') };

        if (prev[id]) {
          if (!prev[id].online && online) {
            emitAlert('zerotier', 'info', `${name} came online`, `ZeroTier member '${name}' (${ip}) is now online`);
          } else if (prev[id].online && !online) {
            emitAlert('zerotier', 'warning', `${name} went offline`, `ZeroTier member '${name}' (${ip}) went offline`);
          }
        }
      }

      setState('zerotier', next);
    } catch (err: any) {
      console.error(`[zerotier] poll error: ${err.message}`);
    }
  },
};
