// localStorage can throw (Safari private mode, quota, blocked site data), so every access is guarded
// and we fall back to an in-memory map for the rest of the session.
const memoryStore = new Map();
let storageWorks;

function hasStorage() {
  if (storageWorks !== undefined) return storageWorks;
  try {
    const probe = '__hnr_probe__';
    window.localStorage.setItem(probe, probe);
    window.localStorage.removeItem(probe);
    storageWorks = true;
  } catch {
    storageWorks = false;
  }
  return storageWorks;
}

export function readJson(key, fallback = null) {
  try {
    const raw = hasStorage() ? window.localStorage.getItem(key) : memoryStore.get(key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeJson(key, value) {
  const raw = JSON.stringify(value);
  try {
    if (hasStorage()) {
      window.localStorage.setItem(key, raw);
      return;
    }
  } catch {
    // Quota exceeded or storage revoked mid-session: keep working from memory.
    storageWorks = false;
  }
  memoryStore.set(key, raw);
}

export function removeKey(key) {
  memoryStore.delete(key);
  try {
    if (hasStorage()) window.localStorage.removeItem(key);
  } catch {
    // nothing to clean up
  }
}

// Lets tests simulate "storage unavailable" and start from a clean slate.
export function resetStorageForTests(forceAvailable) {
  memoryStore.clear();
  storageWorks = forceAvailable;
}

export function readSession(key) {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeSession(key, value) {
  try {
    window.sessionStorage.setItem(key, String(value));
  } catch {
    // scroll restoration is a nice-to-have
  }
}
