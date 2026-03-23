import { Watcher } from '../types';
import { getState, setState } from '../state';
import { emitAlert } from '../alert-manager';

const STREAMS_URL = 'http://10.10.10.238:1984/api/streams';

interface StreamState {
  [name: string]: { active: boolean };
}

export const cameraWatcher: Watcher = {
  name: 'cameras',
  intervalMs: 5 * 60 * 1000,

  async poll() {
    try {
      const res = await fetch(STREAMS_URL, { signal: AbortSignal.timeout(10000) });
      if (!res.ok) {
        emitAlert('cameras', 'warning', 'go2rtc API error', `Status ${res.status}`);
        return;
      }
      const streams: Record<string, any> = await res.json() as Record<string, any>;
      const prev: StreamState = getState('cameras');
      const next: StreamState = {};

      for (const [name, info] of Object.entries(streams)) {
        const hasProducers = Array.isArray(info?.producers) && info.producers.length > 0;
        next[name] = { active: hasProducers };

        if (prev[name]?.active && !hasProducers) {
          emitAlert('cameras', 'warning', `Stream ${name} inactive`, `Camera stream '${name}' lost all producers`);
        }
      }

      setState('cameras', next);
    } catch (err: any) {
      console.error(`[cameras] poll error: ${err.message}`);
    }
  },
};
