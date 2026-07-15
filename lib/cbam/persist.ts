// Client-only persistence bridge between the dashboard and the report page.
// v1 has no backend/URL state — the dashboard writes its state to
// localStorage on every change, and the report page reads the latest
// snapshot on mount. This is enough for "show a buyer this shipment's
// numbers" without introducing a server.

import type { DashboardState } from './shipmentState';

const STORAGE_KEY = 'go2-cbam-dashboard-state-v1';

export function saveDashboardState(state: DashboardState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // localStorage can throw in private-browsing/quota-exceeded contexts —
    // the report page just falls back to defaults, so failing silently is fine.
  }
}

export function loadDashboardState(): DashboardState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as DashboardState;
  } catch {
    return null;
  }
}
