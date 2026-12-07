// Shared recording storage:
// Syncs with server (/api/recordings) so all tablets/HA portals share recordings,
// and caches locally in IndexedDB for offline playback.

const DB_NAME = 'sproutlearn_audio_v1';
const STORE_NAME = 'recordings';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB not supported'));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function saveLocal(key: string, blob: Blob): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(blob, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore local IndexedDB errors
  }
}

async function getLocal(key: string): Promise<Blob | null> {
  try {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve((req.result as Blob | undefined) ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

async function deleteLocal(key: string): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore
  }
}

export async function saveRecording(key: string, blob: Blob): Promise<void> {
  await saveLocal(key, blob);
  try {
    await fetch(`/api/recordings/${encodeURIComponent(key)}`, {
      method: 'PUT',
      headers: { 'Content-Type': blob.type || 'audio/wav' },
      body: blob,
    });
  } catch {
    // Offline or running under Vite dev server without backend
  }
}

export async function getRecording(key: string): Promise<Blob | null> {
  try {
    const res = await fetch(`/api/recordings/${encodeURIComponent(key)}`, {
      cache: 'no-store',
    });
    if (res.ok) {
      const ct = res.headers.get('content-type') || '';
      if (ct.includes('audio/')) {
        const blob = await res.blob();
        if (blob.size > 44) {
          await saveLocal(key, blob);
          return blob;
        }
      }
    }
  } catch {
    // Fall back to local IndexedDB when offline
  }
  return getLocal(key);
}

export async function deleteRecording(key: string): Promise<void> {
  await deleteLocal(key);
  try {
    await fetch(`/api/recordings/${encodeURIComponent(key)}`, {
      method: 'DELETE',
    });
  } catch {
    // Ignore offline error
  }
}

export async function listRecordingKeys(): Promise<string[]> {
  const merged = new Set<string>();
  try {
    const res = await fetch('/api/recordings', { cache: 'no-store' });
    if (res.ok) {
      const serverKeys = (await res.json()) as string[];
      serverKeys.forEach((k) => merged.add(k));
    }
  } catch {
    // Ignore offline error
  }
  try {
    const db = await openDb();
    const localKeys = await new Promise<string[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAllKeys();
      req.onsuccess = () => resolve((req.result as string[]) ?? []);
      req.onerror = () => reject(req.error);
    });
    localKeys.forEach((k) => merged.add(k));
  } catch {
    // Ignore
  }
  return Array.from(merged);
}
