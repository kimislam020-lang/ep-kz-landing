// IndexedDB binary storage for uploaded custom .glb / .gltf 3D models.
// Keeps localStorage lean (metadata only) while supporting large CAD/BIM exports (up to 50 MB).

export interface CustomModelMeta {
  id: string;
  shortLabel: string;
  fullName: string;
  fileName: string;
  fileSizeBytes: number;
  scale: number; // 0.25 .. 3.0
  rotationYDeg: number; // 0 .. 360
  showGround: boolean;
  createdAt: number;
}

const DB_NAME = 'ep_kz_3d_models_db';
const DB_VERSION = 1;
const STORE_NAME = 'models';

function openModelsDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Не удалось открыть IndexedDB'));
  });
}

export async function saveModelBinary(id: string, blob: Blob): Promise<void> {
  const db = await openModelsDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put({ id, blob });
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Ошибка сохранения 3D-файла'));
    };
  });
}

export async function loadModelBinary(id: string): Promise<Blob | null> {
  const db = await openModelsDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get(id);
    req.onsuccess = () => {
      db.close();
      const record = req.result as { id: string; blob: Blob } | undefined;
      resolve(record?.blob ?? null);
    };
    req.onerror = () => {
      db.close();
      reject(req.error ?? new Error('Ошибка загрузки 3D-файла'));
    };
  });
}

export async function deleteModelBinary(id: string): Promise<void> {
  const db = await openModelsDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Ошибка удаления 3D-файла'));
    };
  });
}

export async function clearAllModelBinaries(): Promise<void> {
  const db = await openModelsDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).clear();
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('Ошибка очистки хранилища 3D-моделей'));
    };
  });
}
