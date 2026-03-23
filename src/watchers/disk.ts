import { execSync } from 'child_process';
import { Watcher } from '../types';
import { getState, setState } from '../state';
import { emitAlert } from '../alert-manager';

const THRESHOLD = 85;

export const diskWatcher: Watcher = {
  name: 'disk',
  intervalMs: 10 * 60 * 1000,

  async poll() {
    try {
      const raw = execSync('df -h', { encoding: 'utf-8', timeout: 5000 });
      const lines = raw.trim().split('\n').slice(1);
      const alerted: Record<string, boolean> = getState('disk')?.alerted || {};
      const nextAlerted: Record<string, boolean> = {};

      for (const line of lines) {
        const parts = line.split(/\s+/);
        if (parts.length < 6) continue;
        const usage = parseInt(parts[4]);
        const mount = parts[5];
        if (isNaN(usage)) continue;
        // Only care about real mount points starting with /
        if (!mount.startsWith('/')) continue;
        // Skip snapshot/virtual mounts
        if (mount.includes('/snapshot') || mount.includes('/TimeMachine')) continue;

        if (usage >= THRESHOLD) {
          nextAlerted[mount] = true;
          if (!alerted[mount]) {
            emitAlert('disk', usage >= 95 ? 'critical' : 'warning', `Disk ${mount} at ${usage}%`, `Mount '${mount}' is ${usage}% full`);
          }
        }
      }

      setState('disk', { alerted: nextAlerted });
    } catch (err: any) {
      console.error(`[disk] poll error: ${err.message}`);
    }
  },
};
