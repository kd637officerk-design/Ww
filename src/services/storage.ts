import { Note, Notebook, AppSettings, WallpaperConfig } from '../types';

const DB_NAME = 'DiarioDB_v2';
const STORE_NOTES = 'notes';
const STORE_SETTINGS = 'settings';
const STORE_NOTEBOOKS = 'notebooks';

export const PRESET_WALLPAPERS: WallpaperConfig[] = [
  {
    id: 'amoled_black',
    name: 'AMOLED Pure Pitch',
    type: 'preset',
    url: '',
    dim: 0,
    blur: 0,
  },
  {
    id: 'cyberpunk_rain',
    name: '4K Cyberpunk Neon Rain',
    type: 'preset',
    url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=3840&q=85',
    thumbnail: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=400&q=70',
    dim: 45,
    blur: 4,
  },
  {
    id: 'dark_knight',
    name: '4K Dark Fantasy Warrior',
    type: 'preset',
    url: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=3840&q=85',
    thumbnail: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=400&q=70',
    dim: 50,
    blur: 6,
  },
  {
    id: 'deep_space',
    name: '4K Nebula Void',
    type: 'preset',
    url: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=3840&q=85',
    thumbnail: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=400&q=70',
    dim: 40,
    blur: 3,
  },
  {
    id: 'gif_lofi_rain',
    name: 'Animated GIF - Lo-Fi Cyber City',
    type: 'gif',
    url: 'https://media.giphy.com/media/xT9IgzoKnwFNmISR8I/giphy.gif',
    thumbnail: 'https://media.giphy.com/media/xT9IgzoKnwFNmISR8I/200.gif',
    dim: 55,
    blur: 4,
  },
  {
    id: 'gif_pixel_fire',
    name: 'Animated GIF - Pixel Campfire',
    type: 'gif',
    url: 'https://media.giphy.com/media/13HgwGsXF0aiGY/giphy.gif',
    thumbnail: 'https://media.giphy.com/media/13HgwGsXF0aiGY/200.gif',
    dim: 60,
    blur: 2,
  },
  {
    id: 'golden_desert',
    name: '4K Golden Warrior & Dune',
    type: 'preset',
    url: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=3840&q=85',
    thumbnail: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=400&q=70',
    dim: 50,
    blur: 5,
  },
];

export const DEFAULT_NOTEBOOKS: Notebook[] = [];

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'amoled',
  accentColor: '#f59e0b', // Keep amber
  wallpaper: PRESET_WALLPAPERS[0],
  displayOptions: {
    addNewItemsToBottom: true,
    moveCheckedItemsToBottom: true,
    displayRichLinkPreviews: true,
    layout: 'grid',
    density: 'comfortable',
    fontFamily: 'sans',
  },
  noteCreation: {
    createTextNotesByDefault: true,
  },
  sharing: {
    enableSharing: true,
  },
  notebooks: {
    syncWifiOnly: false,
    syncAllPageContent: true,
    defaultSection: 'General',
  },
  oneNoteFloatie: true,
  blockAds: true,
  userAccount: {
    name: 'Billie J. Bazile.',
    email: 'billjbazile05@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
    isGoogleConnected: true,
    lastSynced: Date.now(),
    syncKey: 'billie_diario_sync',
  },
};

export const INITIAL_NOTES: Note[] = [];

// Open IndexedDB
function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      return reject(new Error('IndexedDB not supported'));
    }
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NOTES)) {
        db.createObjectStore(STORE_NOTES, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_SETTINGS)) {
        db.createObjectStore(STORE_SETTINGS, { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains(STORE_NOTEBOOKS)) {
        db.createObjectStore(STORE_NOTEBOOKS, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// Clear legacy v1 data once if present
function cleanupLegacyStorage() {
  if (typeof window === 'undefined') return;
  try {
    if (!localStorage.getItem('diario_v2_cleaned')) {
      localStorage.removeItem('diario_notes');
      localStorage.removeItem('diario_notebooks');
      if (window.indexedDB) {
        window.indexedDB.deleteDatabase('DiarioDB_v1');
      }
      localStorage.setItem('diario_v2_cleaned', 'true');
    }
  } catch {
    // ignore storage access issues
  }
}

// Storage helpers
export const storage = {
  async clearAllData(): Promise<void> {
    await this.saveAllNotes([]);
    await this.saveAllNotebooks([]);
    localStorage.removeItem('diario_notes');
    localStorage.removeItem('diario_notebooks');
  },

  async getNotes(): Promise<Note[]> {
    cleanupLegacyStorage();
    try {
      const db = await openDB();
      return new Promise((resolve) => {
        const tx = db.transaction(STORE_NOTES, 'readonly');
        const store = tx.objectStore(STORE_NOTES);
        const req = store.getAll();
        req.onsuccess = () => {
          if (req.result && req.result.length > 0) {
            resolve(req.result);
          } else {
            // Seed initial
            this.saveAllNotes(INITIAL_NOTES).then(() => resolve(INITIAL_NOTES));
          }
        };
        req.onerror = () => {
          const raw = localStorage.getItem('diario_notes');
          resolve(raw ? JSON.parse(raw) : INITIAL_NOTES);
        };
      });
    } catch {
      const raw = localStorage.getItem('diario_notes');
      return raw ? JSON.parse(raw) : INITIAL_NOTES;
    }
  },

  async saveNote(note: Note): Promise<void> {
    try {
      const db = await openDB();
      const tx = db.transaction(STORE_NOTES, 'readwrite');
      tx.objectStore(STORE_NOTES).put(note);
    } catch {
      const notes = await this.getNotes();
      const idx = notes.findIndex((n) => n.id === note.id);
      if (idx >= 0) notes[idx] = note;
      else notes.unshift(note);
      localStorage.setItem('diario_notes', JSON.stringify(notes));
    }
  },

  async saveAllNotes(notes: Note[]): Promise<void> {
    try {
      const db = await openDB();
      const tx = db.transaction(STORE_NOTES, 'readwrite');
      const store = tx.objectStore(STORE_NOTES);
      store.clear();
      for (const n of notes) {
        store.put(n);
      }
      localStorage.setItem('diario_notes', JSON.stringify(notes));
    } catch {
      localStorage.setItem('diario_notes', JSON.stringify(notes));
    }
  },

  async deleteNote(id: string): Promise<void> {
    try {
      const db = await openDB();
      const tx = db.transaction(STORE_NOTES, 'readwrite');
      tx.objectStore(STORE_NOTES).delete(id);
    } catch {
      const notes = (await this.getNotes()).filter((n) => n.id !== id);
      localStorage.setItem('diario_notes', JSON.stringify(notes));
    }
  },

  async getNotebooks(): Promise<Notebook[]> {
    try {
      const db = await openDB();
      return new Promise((resolve) => {
        const tx = db.transaction(STORE_NOTEBOOKS, 'readonly');
        const store = tx.objectStore(STORE_NOTEBOOKS);
        const req = store.getAll();
        req.onsuccess = () => {
          if (req.result && req.result.length > 0) {
            resolve(req.result);
          } else {
            this.saveAllNotebooks(DEFAULT_NOTEBOOKS).then(() => resolve(DEFAULT_NOTEBOOKS));
          }
        };
        req.onerror = () => {
          const raw = localStorage.getItem('diario_notebooks');
          resolve(raw ? JSON.parse(raw) : DEFAULT_NOTEBOOKS);
        };
      });
    } catch {
      const raw = localStorage.getItem('diario_notebooks');
      return raw ? JSON.parse(raw) : DEFAULT_NOTEBOOKS;
    }
  },

  async saveAllNotebooks(notebooks: Notebook[]): Promise<void> {
    try {
      const db = await openDB();
      const tx = db.transaction(STORE_NOTEBOOKS, 'readwrite');
      const store = tx.objectStore(STORE_NOTEBOOKS);
      store.clear();
      for (const nb of notebooks) {
        store.put(nb);
      }
      localStorage.setItem('diario_notebooks', JSON.stringify(notebooks));
    } catch {
      localStorage.setItem('diario_notebooks', JSON.stringify(notebooks));
    }
  },

  async getSettings(): Promise<AppSettings> {
    try {
      const db = await openDB();
      return new Promise((resolve) => {
        const tx = db.transaction(STORE_SETTINGS, 'readonly');
        const store = tx.objectStore(STORE_SETTINGS);
        const req = store.get('app_settings');
        req.onsuccess = () => {
          if (req.result?.value) {
            resolve({ ...DEFAULT_SETTINGS, ...req.result.value });
          } else {
            const raw = localStorage.getItem('diario_settings');
            resolve(raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS);
          }
        };
        req.onerror = () => {
          const raw = localStorage.getItem('diario_settings');
          resolve(raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS);
        };
      });
    } catch {
      const raw = localStorage.getItem('diario_settings');
      return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
    }
  },

  async saveSettings(settings: AppSettings): Promise<void> {
    try {
      const db = await openDB();
      const tx = db.transaction(STORE_SETTINGS, 'readwrite');
      tx.objectStore(STORE_SETTINGS).put({ key: 'app_settings', value: settings });
      localStorage.setItem('diario_settings', JSON.stringify(settings));
    } catch {
      localStorage.setItem('diario_settings', JSON.stringify(settings));
    }
  },

  // Export full JSON bundle for Cross-Platform Backup
  async exportFullBackup(): Promise<string> {
    const notes = await this.getNotes();
    const notebooks = await this.getNotebooks();
    const settings = await this.getSettings();

    const backup = {
      app: 'Diario',
      version: '2.0',
      exportedAt: Date.now(),
      notes,
      notebooks,
      settings,
    };
    return JSON.stringify(backup, null, 2);
  },

  // Restore full backup JSON bundle
  async restoreFullBackup(jsonString: string): Promise<boolean> {
    try {
      const data = JSON.parse(jsonString);
      if (data.notes && Array.isArray(data.notes)) {
        await this.saveAllNotes(data.notes);
      }
      if (data.notebooks && Array.isArray(data.notebooks)) {
        await this.saveAllNotebooks(data.notebooks);
      }
      if (data.settings) {
        await this.saveSettings(data.settings);
      }
      return true;
    } catch (e) {
      console.error('Failed to restore backup', e);
      return false;
    }
  },

  // Cross-device server sync
  async syncToCloud(syncKey: string): Promise<{ success: boolean; message: string }> {
    try {
      const notes = await this.getNotes();
      const notebooks = await this.getNotebooks();
      const settings = await this.getSettings();

      const payload = {
        notes,
        notebooks,
        settings,
      };

      const res = await fetch('/api/sync/backup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ syncKey, data: payload }),
      });
      const data = await res.json();
      return { success: res.ok, message: data.message || 'Synced to cloud' };
    } catch (e: any) {
      return { success: false, message: e.message || 'Offline - backup stored locally' };
    }
  },

  async restoreFromCloud(syncKey: string): Promise<{ success: boolean; message: string }> {
    try {
      const res = await fetch(`/api/sync/restore/${encodeURIComponent(syncKey)}`);
      if (!res.ok) {
        throw new Error('Sync key not found on cloud server');
      }
      const json = await res.json();
      if (json.data) {
        if (json.data.notes) await this.saveAllNotes(json.data.notes);
        if (json.data.notebooks) await this.saveAllNotebooks(json.data.notebooks);
        if (json.data.settings) await this.saveSettings(json.data.settings);
        return { success: true, message: 'Cloud restore completed!' };
      }
      return { success: false, message: 'Invalid cloud data received' };
    } catch (e: any) {
      return { success: false, message: e.message || 'Cloud restore failed' };
    }
  },
};
