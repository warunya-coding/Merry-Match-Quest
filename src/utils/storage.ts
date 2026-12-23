import {
  createInitialSavedState,
  DEFAULT_VOCABULARY,
} from '../data/gameData';
import {
  CustomAssetMap,
  GameHistoryEntry,
  SavedState,
  VocabItem,
} from '../types/game';

const STORAGE_KEY = 'merry_match_quest_state_v1';
const VOCAB_KEY = 'merry_match_quest_vocab_v1';
const IDB_NAME = 'MerryMatchQuestAssetsDB';
const IDB_STORE = 'assets';
const IDB_VERSION = 1;

export function isLocalStorageAvailable(): boolean {
  try {
    const testKey = '__mmq_test__';
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

export function loadSavedState(): { state: SavedState; storageOk: boolean } {
  const fallback = createInitialSavedState();
  if (!isLocalStorageAvailable()) {
    return { state: fallback, storageOk: false };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { state: fallback, storageOk: true };
    const parsed = JSON.parse(raw) as Partial<SavedState>;
    return {
      storageOk: true,
      state: {
        ...fallback,
        ...parsed,
        progress: {
          picture: {
            ...fallback.progress.picture,
            ...(parsed.progress?.picture || {}),
            levels: { ...(parsed.progress?.picture?.levels || {}) },
          },
          word: {
            ...fallback.progress.word,
            ...(parsed.progress?.word || {}),
            levels: { ...(parsed.progress?.word?.levels || {}) },
          },
          bilingual: {
            ...fallback.progress.bilingual,
            ...(parsed.progress?.bilingual || {}),
            levels: { ...(parsed.progress?.bilingual?.levels || {}) },
          },
        },
        sound: { ...fallback.sound, ...(parsed.sound || {}) },
        teacher: { ...fallback.teacher, ...(parsed.teacher || {}) },
        history: Array.isArray(parsed.history) ? parsed.history : [],
        lastStageVocabIds: Array.isArray(parsed.lastStageVocabIds)
          ? parsed.lastStageVocabIds
          : [],
      },
    };
  } catch {
    return { state: fallback, storageOk: true };
  }
}

export function persistSavedState(state: SavedState): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function loadVocabulary(): VocabItem[] {
  if (!isLocalStorageAvailable()) return DEFAULT_VOCABULARY;
  try {
    const raw = window.localStorage.getItem(VOCAB_KEY);
    if (!raw) return DEFAULT_VOCABULARY;
    const parsed = JSON.parse(raw) as VocabItem[];
    if (!Array.isArray(parsed) || parsed.length < 12) return DEFAULT_VOCABULARY;
    return parsed;
  } catch {
    return DEFAULT_VOCABULARY;
  }
}

export function persistVocabulary(vocab: VocabItem[]): boolean {
  try {
    window.localStorage.setItem(VOCAB_KEY, JSON.stringify(vocab));
    return true;
  } catch {
    return false;
  }
}

export function resetVocabularyStorage(): VocabItem[] {
  try {
    window.localStorage.removeItem(VOCAB_KEY);
  } catch {
    // ignore
  }
  return DEFAULT_VOCABULARY;
}

// IndexedDB for custom uploaded & cropped images
function openAssetsDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = window.indexedDB.open(IDB_NAME, IDB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('IndexedDB open error'));
  });
}

export async function loadAllCustomAssets(): Promise<CustomAssetMap> {
  try {
    const db = await openAssetsDB();
    return await new Promise<CustomAssetMap>((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.openCursor();
      const map: CustomAssetMap = {};
      req.onsuccess = () => {
        const cursor = req.result;
        if (cursor) {
          if (typeof cursor.key === 'string' && typeof cursor.value === 'string') {
            map[cursor.key] = cursor.value;
          }
          cursor.continue();
        } else {
          resolve(map);
        }
      };
      req.onerror = () => resolve({});
    });
  } catch {
    return {};
  }
}

export async function saveCustomAsset(assetId: string, dataUrl: string): Promise<boolean> {
  try {
    const db = await openAssetsDB();
    return await new Promise<boolean>((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      store.put(dataUrl, assetId);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    });
  } catch {
    return false;
  }
}

export async function deleteCustomAsset(assetId: string): Promise<boolean> {
  try {
    const db = await openAssetsDB();
    return await new Promise<boolean>((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      store.delete(assetId);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    });
  } catch {
    return false;
  }
}

export async function clearAllCustomAssets(): Promise<boolean> {
  try {
    const db = await openAssetsDB();
    return await new Promise<boolean>((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      store.clear();
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    });
  } catch {
    return false;
  }
}

export function exportHistoryToCsv(history: GameHistoryEntry[]): string {
  const headers = [
    'Date',
    'Player Name',
    'Mode',
    'Stage',
    'Score',
    'Stars',
    'Moves',
    'Time (s)',
    'Hints Used',
  ];
  const escape = (val: string | number) => {
    const s = String(val).replace(/"/g, '""');
    return `"${s}"`;
  };
  const rows = history.map((h) => [
    new Date(h.completedAt).toLocaleString(),
    h.playerName || 'Guest',
    h.mode,
    `Stage ${h.stageId}: ${h.stageName}`,
    h.score,
    h.stars,
    h.moves,
    h.timeSeconds,
    h.hintsUsed,
  ]);
  return '\uFEFF' + [headers, ...rows].map((r) => r.map(escape).join(',')).join('\n');
}

export function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
