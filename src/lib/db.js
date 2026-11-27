// Local persistence. Goals live in IndexedDB (falls back to localStorage if IndexedDB is
// unavailable, e.g. some private modes). The card draft (text fields only, never the photo)
// lives in localStorage. Every call is wrapped in try/catch; nothing leaves the browser.

const DB_NAME = 'yearglow';
const DB_VERSION = 1;
const STORE = 'goals';
const LS_GOALS = 'yearglow:goals';
export const LS_DRAFT = 'yearglow:draft';

let dbPromise = null;

function openDb() {
  if (typeof indexedDB === 'undefined') return Promise.reject(new Error('no indexedDB'));
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'id' });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
      req.onblocked = () => reject(new Error('IndexedDB blocked'));
    }).catch((e) => {
      dbPromise = null;
      throw e;
    });
  }
  return dbPromise;
}

function tx(mode, fn) {
  return openDb().then(
    (db) =>
      new Promise((resolve, reject) => {
        const t = db.transaction(STORE, mode);
        const store = t.objectStore(STORE);
        const result = fn(store);
        t.oncomplete = () => resolve(result?.result ?? result);
        t.onerror = () => reject(t.error);
        t.onabort = () => reject(t.error);
      })
  );
}

function lsGet(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v == null ? fallback : JSON.parse(v);
  } catch {
    return fallback;
  }
}

function lsSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function lsRemove(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}

export async function loadGoals() {
  try {
    const all = await tx('readonly', (s) => s.getAll());
    return Array.isArray(all) ? all : [];
  } catch {
    return lsGet(LS_GOALS, []);
  }
}

export async function saveGoal(goal) {
  try {
    await tx('readwrite', (s) => s.put(goal));
  } catch {
    const all = lsGet(LS_GOALS, []).filter((g) => g.id !== goal.id);
    all.push(goal);
    if (!lsSet(LS_GOALS, all)) throw new Error('Could not save. Storage may be full or disabled.');
  }
}

export async function deleteGoal(id) {
  try {
    await tx('readwrite', (s) => s.delete(id));
  } catch {
    lsSet(LS_GOALS, lsGet(LS_GOALS, []).filter((g) => g.id !== id));
  }
}

export async function replaceGoals(goals) {
  try {
    await tx('readwrite', (s) => {
      s.clear();
      for (const g of goals) s.put(g);
    });
  } catch {
    if (!lsSet(LS_GOALS, goals)) throw new Error('Could not save. Storage may be full or disabled.');
  }
}

export function loadDraft() {
  return lsGet(LS_DRAFT, null);
}

export function saveDraft(card) {
  return lsSet(LS_DRAFT, card);
}

/** Delete everything this app stores locally. */
export async function resetAll() {
  try {
    await tx('readwrite', (s) => s.clear());
  } catch {
    /* fall through */
  }
  lsRemove(LS_GOALS);
  lsRemove(LS_DRAFT);
}
