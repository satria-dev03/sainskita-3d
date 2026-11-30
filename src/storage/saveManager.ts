import { SaveData } from '../types/game';

const DB_NAME = 'IpasAdventure6DB';
const DB_VERSION = 1;
const STORE_NAME = 'playerSaves';
const SAVE_KEY = 'slot_1';

export const DEFAULT_SAVE: SaveData = {
  id: SAVE_KEY,
  character: 'Firza',
  position: { x: 0, y: 0, z: 12 },
  xp: 0,
  level: 1,
  coins: 0,
  stars: 0,
  badges: [],
  completedMissions: [],
  activeMissionId: 'misi_1',
  missionStep: 0,
  collectedSupplies: [],
  inspectedOrgans: [],
  inspectedStalls: [],
  inspectedClinicCases: [],
  world2Unlocked: false,
  settings: {
    quality: 'medium',
    cameraSensitivity: 1.0
  },
  updatedAt: Date.now()
};

export class SaveManager {
  private dbPromise: Promise<IDBDatabase>;

  constructor() {
    this.dbPromise = this.openDB();
  }

  private openDB(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async loadSave(): Promise<SaveData | null> {
    try {
      const db = await this.dbPromise;
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.get(SAVE_KEY);
        req.onsuccess = () => {
          const raw = req.result as SaveData | undefined;
          if (!raw) {
            resolve(null);
            return;
          }
   if ((raw as any).character === 'Raka') raw.character = 'Firza';
   if ((raw as any).character === 'Nara') raw.character = 'Fio';
   resolve({
            ...structuredClone(DEFAULT_SAVE),
            ...raw,
            inspectedOrgans: raw.inspectedOrgans || [],
            inspectedStalls: raw.inspectedStalls || [],
            inspectedClinicCases: raw.inspectedClinicCases || [],
            world2Unlocked: Boolean(raw.world2Unlocked)
          });
        };
        req.onerror = () => reject(req.error);
      });
    } catch {
      return null;
    }
  }

  async writeSave(data: SaveData): Promise<void> {
    const db = await this.dbPromise;
    const payload: SaveData = { ...data, id: SAVE_KEY, updatedAt: Date.now() };
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(payload);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }

  async clearSave(): Promise<void> {
    const db = await this.dbPromise;
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(SAVE_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }
}