import { configureStore } from '@reduxjs/toolkit';
import authReducer, { createInitialAuthState } from '../features/auth/authSlice';
import uiReducer, { loadUiState } from '../features/ui/uiSlice';
import readHistoryReducer, { loadReadHistory } from '../features/history/readHistorySlice';
import { hasAuthHint } from '../features/auth/authApi';
import { isFirebaseConfigured } from '../services/firebase';
import { readJson, writeJson } from '../utils/storage';
import { throttle } from '../utils/throttle';

// State split: React Query owns everything that comes from a server (feeds, items, comments,
// search, users, bookmarks). Redux only holds client state: auth, UI preferences and read history.

const UI_KEY = 'hnr:ui';
const HISTORY_KEY = 'hnr:history';

export function createStore(preloadedState) {
  return configureStore({
    reducer: {
      auth: authReducer,
      ui: uiReducer,
      readHistory: readHistoryReducer,
    },
    preloadedState,
  });
}

export const store = createStore({
  auth: createInitialAuthState(isFirebaseConfigured && hasAuthHint()),
  ui: loadUiState(readJson(UI_KEY)),
  readHistory: loadReadHistory(readJson(HISTORY_KEY)),
});

// Throttled so rapid actions (marking several stories read) cost one localStorage write per second, not one each.
const saveToStorage = throttle(() => {
  const { ui, readHistory } = store.getState();
  writeJson(UI_KEY, { theme: ui.theme, density: ui.density, openLinksInNewTab: ui.openLinksInNewTab });
  writeJson(HISTORY_KEY, readHistory);
}, 1000);

let lastUi = store.getState().ui;
let lastHistory = store.getState().readHistory;
store.subscribe(() => {
  const { ui, readHistory } = store.getState();
  if (ui === lastUi && readHistory === lastHistory) return;
  lastUi = ui;
  lastHistory = readHistory;
  saveToStorage();
});

// Don't lose the last throttled write when the tab closes.
window.addEventListener('pagehide', () => saveToStorage.flush());
