import { Watcher } from '../types';
import { getState, setState } from '../state';
import { emitAlert } from '../alert-manager';

const ENDPOINTS = [
  { name: 'POS Backend', url: 'http://10.10.10.238:3000/' },
  { name: 'SentryFlow', url: 'http://10.10.10.238:3890/health' },
  { name: 'Skynet Dashboard', url: 'http://localhost:3210/' },
  { name: 'Signage', url: 'http://172.81.61.36:3400/health' },
  { name: 'Protect Listener', url: 'http://10.10.10.238:3850/' },
];

interface HealthState {
  [name: string]: { up: boolean; lastDown?: string };
}

export const apiHealthWatcher: Watcher = {
  name: 'api-health',
  intervalMs: 5 * 60 * 1000,

  async poll() {
    const prev: HealthState = getState('api-health');
    const next: HealthState = {};

    for (const ep of ENDPOINTS) {
      let up = false;
      try {
        const res = await fetch(ep.url, { signal: AbortSignal.timeout(10000) });
        up = res.ok;
      } catch {}

      next[ep.name] = { up, lastDown: up ? undefined : (prev[ep.name]?.lastDown || new Date().toISOString()) };

      if (prev[ep.name]?.up && !up) {
        emitAlert('api-health', 'critical', `${ep.name} is down`, `Endpoint ${ep.url} is not responding`);
      } else if (prev[ep.name] && !prev[ep.name].up && up) {
        emitAlert('api-health', 'info', `${ep.name} recovered`, `Endpoint ${ep.url} is back online`);
      }
    }

    setState('api-health', next);
  },
};
