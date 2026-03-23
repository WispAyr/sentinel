import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { dirname, join } from 'path';

const STATE_PATH = join(__dirname, '..', 'data', 'sentinel-state.json');

let state: Record<string, any> = {};

export function loadState(): void {
  try {
    if (existsSync(STATE_PATH)) {
      state = JSON.parse(readFileSync(STATE_PATH, 'utf-8'));
    }
  } catch {
    state = {};
  }
}

export function saveState(): void {
  const dir = dirname(STATE_PATH);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  writeFileSync(STATE_PATH, JSON.stringify(state, null, 2));
}

export function getState(watcher: string): any {
  return state[watcher] ?? {};
}

export function setState(watcher: string, value: any): void {
  state[watcher] = value;
  saveState();
}
