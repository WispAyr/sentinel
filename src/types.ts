export interface Alert {
  id: string;
  watcher: string;
  severity: 'info' | 'warning' | 'critical';
  title: string;
  message: string;
  timestamp: string;
  acknowledged: boolean;
}

export interface AlertFile {
  alerts: Alert[];
  lastCheck: string;
}

export interface Watcher {
  name: string;
  intervalMs: number;
  poll(): Promise<void>;
}

export interface WatcherState {
  [key: string]: any;
}
