/**
 * Stockage local persistant des musiques importées via IndexedDB
 * Permet de conserver les fichiers audio importés par l'utilisateur entre les sessions
 * sans backend ni limite stricte de 5 Mo du localStorage.
 */

import { SavedAudioTrackMeta } from '../types';

export interface StoredAudioTrack extends SavedAudioTrackMeta {
  blob: Blob;
}

const DB_NAME = 'TypoWaveMusicDB';
const DB_VERSION = 1;
const STORE_NAME = 'tracks';
const LAST_TRACK_KEY = 'typowave_last_track_id';

function openMusicDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Failed to open IndexedDB'));
  });
}

function toMeta(record: StoredAudioTrack): SavedAudioTrackMeta {
  return {
    id: record.id,
    name: record.name,
    mimeType: record.mimeType,
    size: record.size,
    addedAt: record.addedAt,
  };
}

/**
 * Liste toutes les musiques sauvegardées (triées de la plus récente à la plus ancienne)
 */
export async function listSavedTracks(): Promise<SavedAudioTrackMeta[]> {
  try {
    const db = await openMusicDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();

      req.onsuccess = () => {
        const items = (req.result as StoredAudioTrack[] | undefined) || [];
        const metas = items
          .map(toMeta)
          .sort((a, b) => b.addedAt - a.addedAt);
        resolve(metas);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

/**
 * Sauvegarde un fichier audio importé dans IndexedDB (déduplique si même nom + même taille)
 */
export async function saveTrackToStorage(file: File): Promise<SavedAudioTrackMeta | null> {
  try {
    const db = await openMusicDB();
    const existingList = await listSavedTracks();
    const duplicate = existingList.find(
      (t) => t.name === file.name && t.size === file.size
    );

    const record: StoredAudioTrack = {
      id: duplicate ? duplicate.id : `track-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: file.name,
      mimeType: file.type || 'audio/mpeg',
      size: file.size,
      addedAt: Date.now(),
      blob: file,
    };

    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(record);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });

    setLastActiveTrackId(record.id);
    return toMeta(record);
  } catch (err) {
    console.warn('Impossible de sauvegarder la musique localement :', err);
    return null;
  }
}

/**
 * Récupère une piste complète (métadonnées + Blob) depuis IndexedDB
 */
export async function getSavedTrack(id: string): Promise<StoredAudioTrack | null> {
  try {
    const db = await openMusicDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(id);
      req.onsuccess = () => resolve((req.result as StoredAudioTrack | undefined) || null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

/**
 * Supprime une musique sauvegardée
 */
export async function deleteSavedTrack(id: string): Promise<void> {
  try {
    const db = await openMusicDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });

    if (getLastActiveTrackId() === id) {
      setLastActiveTrackId(null);
    }
  } catch (err) {
    console.warn('Impossible de supprimer la musique :', err);
  }
}

export function getLastActiveTrackId(): string | null {
  try {
    return localStorage.getItem(LAST_TRACK_KEY);
  } catch {
    return null;
  }
}

export function setLastActiveTrackId(id: string | null): void {
  try {
    if (id) {
      localStorage.setItem(LAST_TRACK_KEY, id);
    } else {
      localStorage.removeItem(LAST_TRACK_KEY);
    }
  } catch {
    // Ignore storage quota or privacy mode errors
  }
}
