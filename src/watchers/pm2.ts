import { execSync } from 'child_process';
import { Watcher } from '../types';
import { getState, setState } from '../state';
import { emitAlert } from '../alert-manager';

interface ProcessState {
  [name: string]: { status: string; restarts: number; memory: number; checkedAt: string };
}

export const pm2Watcher: Watcher = {
  name: 'pm2',
  intervalMs: 60 * 1000,

  async poll() {
    try {
      const raw = execSync('pm2 jlist', { encoding: 'utf-8', timeout: 10000 });
      const procs: any[] = JSON.parse(raw);
      const prev: ProcessState = getState('pm2');
      const next: ProcessState = {};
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
            emitAlert('pm2', 'critical', `${name} crashed`, `PM2 process '${name}' changed from online to ${status}`);
          }
          // Restart storm
          const restartDelta = restarts - prev[name].restarts;
          if (restartDelta > 3) {
            emitAlert('pm2', 'warning', `${name} restart storm`, `${name} restarted ${restartDelta} times since last check`);
          }
        }
      }

      // Total memory check (1.5GB)
      if (totalMemory > 1.5 * 1024 * 1024 * 1024) {
        const mb = Math.round(totalMemory / 1024 / 1024);
        emitAlert('pm2', 'warning', 'High PM2 memory usage', `Total PM2 memory: ${mb}MB (>1.5GB)`);
      }

      setState('pm2', next);
    } catch (err: any) {
      console.error(`[pm2] poll error: ${err.message}`);
    }
  },
};
