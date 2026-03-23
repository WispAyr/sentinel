import { loadState } from './state';
import { Watcher } from './types';
import { zerotierWatcher } from './watchers/zerotier';
import { pm2Watcher } from './watchers/pm2';
import { cameraWatcher } from './watchers/cameras';
import { diskWatcher } from './watchers/disk';
import { apiHealthWatcher } from './watchers/api-health';

const watchers: Watcher[] = [
  zerotierWatcher,
  pm2Watcher,
  cameraWatcher,
  diskWatcher,
  apiHealthWatcher,
];

async function runWatcher(w: Watcher): Promise<void> {
  try {
    await w.poll();
  } catch (err: any) {
    console.error(`[${w.name}] unhandled error: ${err.message}`);
  }
}

async function main(): Promise<void> {
  console.log('[sentinel] Starting up...');
  loadState();

  // Initial poll all watchers
  console.log('[sentinel] Running initial polls...');
  for (const w of watchers) {
    await runWatcher(w);
  }
  console.log('[sentinel] Initial polls complete. Starting intervals.');

  // Schedule each watcher on its interval
  for (const w of watchers) {
    setInterval(() => runWatcher(w), w.intervalMs);
    console.log(`[sentinel] ${w.name}: every ${w.intervalMs / 1000}s`);
  }
}

main().catch((err) => {
  console.error('[sentinel] Fatal:', err);
  process.exit(1);
});
