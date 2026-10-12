import type { QRConfig } from '../types/qr';
import type { QRFolder, StorageBackup, StorageMetadata } from '../types/storage';
import { supabaseStorage } from './supabaseStorage';

export interface IQRStorageService {
  getAll(): QRConfig[];
  getById(id: string): QRConfig | null;
  save(config: QRConfig): QRConfig;
  update(id: string, updates: Partial<QRConfig>): QRConfig;
  delete(id: string): boolean;
  duplicate(id: string): QRConfig | null;
  getFolders(): QRFolder[];
  createFolder(name: string, color?: string): QRFolder;
  deleteFolder(folderId: string): boolean;
  exportBackup(): StorageBackup;
  importBackup(backupData: StorageBackup): boolean;
  getMetadata(): StorageMetadata;
  clearAll(): void;
  syncWithCloud(): Promise<{ pulled: number; pushed: number }>;
  isCloudConnected(): boolean;
  getUserPlan(): 'free' | 'pro' | 'business';
  setUserPlan(plan: 'free' | 'pro' | 'business'): void;
  getStorageLimit(): number;
  canSaveNewItem(): boolean;
}

const STORAGE_KEYS = {
  ITEMS: 'qrixo_qr_items_v1',
  FOLDERS: 'qrixo_qr_folders_v1',
  TRASH: 'qrixo_qr_trash_v1',
};

class LocalStorageService implements IQRStorageService {
  private safeParse<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw) as T;
    } catch (e) {
      console.warn(`[Qrixo Storage] Failed to parse key ${key}, using fallback:`, e);
      return fallback;
    }
  }

  private safeSave<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error(`[Qrixo Storage] LocalStorage write error for ${key}:`, e);
      throw new Error('Local storage quota exceeded or storage unavailable.');
    }
  }

  getUserPlan(): 'free' | 'pro' | 'business' {
    try {
      const rawUser = localStorage.getItem('qrixo_user');
      if (rawUser) {
        const u = JSON.parse(rawUser);
        if (u.plan) return u.plan;
      }
      const savedPlan = localStorage.getItem('qrixo_user_plan');
      if (savedPlan === 'pro' || savedPlan === 'business') return savedPlan;
    } catch {}
    return 'free';
  }

  setUserPlan(plan: 'free' | 'pro' | 'business'): void {
    try {
      localStorage.setItem('qrixo_user_plan', plan);
      const rawUser = localStorage.getItem('qrixo_user');
      if (rawUser) {
        const u = JSON.parse(rawUser);
        u.plan = plan;
        localStorage.setItem('qrixo_user', JSON.stringify(u));
      }
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('qrixo_plan_changed', { detail: { plan } }));
      }
    } catch {}
  }

  getStorageLimit(): number {
    const plan = this.getUserPlan();
    if (plan === 'pro' || plan === 'business') {
      return Infinity;
    }
    return 10;
  }

  canSaveNewItem(): boolean {
    return this.getAll().length < this.getStorageLimit();
  }

  getAll(): QRConfig[] {
    return this.safeParse<QRConfig[]>(STORAGE_KEYS.ITEMS, []);
  }

  getById(id: string): QRConfig | null {
    const items = this.getAll();
    return items.find((item) => item.id === id) || null;
  }

  save(config: QRConfig): QRConfig {
    const items = this.getAll();
    const existingIndex = items.findIndex((i) => i.id === config.id);

    // Enforce 10 static QR codes limit for free tier when saving a NEW item
    if (existingIndex === -1 && items.length >= this.getStorageLimit()) {
      throw new Error(
        `Free plan storage limit reached (${this.getStorageLimit()} static QR codes). Upgrade to Pro for unlimited storage.`
      );
    }

    const now = new Date().toISOString();
    const itemToSave = {
      ...config,
      updatedAt: now,
      createdAt: config.createdAt || now,
    };

    if (existingIndex >= 0) {
      items[existingIndex] = itemToSave;
    } else {
      items.unshift(itemToSave);
    }

    this.safeSave(STORAGE_KEYS.ITEMS, items);

    if (supabaseStorage.isAvailable()) {
      supabaseStorage.upsertCloudItem(itemToSave).catch((err) =>
        console.warn('[Supabase Sync] save item error:', err)
      );
    }

    return itemToSave;
  }

  update(id: string, updates: Partial<QRConfig>): QRConfig {
    const items = this.getAll();
    const index = items.findIndex((i) => i.id === id);
    if (index === -1) {
      throw new Error(`QR configuration with ID ${id} not found.`);
    }

    const updated: QRConfig = {
      ...items[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    items[index] = updated;
    this.safeSave(STORAGE_KEYS.ITEMS, items);

    if (supabaseStorage.isAvailable()) {
      supabaseStorage.upsertCloudItem(updated).catch((err) =>
        console.warn('[Supabase Sync] update item error:', err)
      );
    }

    return updated;
  }

  delete(id: string): boolean {
    const items = this.getAll();
    const toDelete = items.find((i) => i.id === id);
    if (!toDelete) return false;

    // Filter out item
    const remaining = items.filter((i) => i.id !== id);
    this.safeSave(STORAGE_KEYS.ITEMS, remaining);

    // Save to trash for recovery
    const trash = this.safeParse<QRConfig[]>(STORAGE_KEYS.TRASH, []);
    trash.unshift({ ...toDelete, updatedAt: new Date().toISOString() });
    this.safeSave(STORAGE_KEYS.TRASH, trash.slice(0, 50));

    if (supabaseStorage.isAvailable()) {
      supabaseStorage.deleteCloudItem(id).catch((err) =>
        console.warn('[Supabase Sync] delete item error:', err)
      );
    }

    return true;
  }

  duplicate(id: string): QRConfig | null {
    const item = this.getById(id);
    if (!item) return null;

    const duplicated: QRConfig = {
      ...item,
      id: 'qr_' + Math.random().toString(36).substring(2, 9) + Date.now().toString(36),
      title: `${item.title} (Copy)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    return this.save(duplicated);
  }

  getFolders(): QRFolder[] {
    return this.safeParse<QRFolder[]>(STORAGE_KEYS.FOLDERS, [
      { id: 'f_personal', name: 'Personal', color: '#1A73E8', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
      { id: 'f_business', name: 'Business', color: '#188038', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
      { id: 'f_marketing', name: 'Marketing', color: '#A142F4', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    ]);
  }

  createFolder(name: string, color = '#1A73E8'): QRFolder {
    const folders = this.getFolders();
    const newFolder: QRFolder = {
      id: 'f_' + Math.random().toString(36).substring(2, 9),
      name: name.trim(),
      color,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    folders.push(newFolder);
    this.safeSave(STORAGE_KEYS.FOLDERS, folders);

    if (supabaseStorage.isAvailable()) {
      supabaseStorage.upsertCloudFolder(newFolder).catch((err) =>
        console.warn('[Supabase Sync] create folder error:', err)
      );
    }

    return newFolder;
  }

  deleteFolder(folderId: string): boolean {
    const folders = this.getFolders();
    const filtered = folders.filter((f) => f.id !== folderId);
    this.safeSave(STORAGE_KEYS.FOLDERS, filtered);

    // Remove folder association from items
    const items = this.getAll().map((item) =>
      item.folderId === folderId ? { ...item, folderId: null } : item
    );
    this.safeSave(STORAGE_KEYS.ITEMS, items);

    if (supabaseStorage.isAvailable()) {
      supabaseStorage.deleteCloudFolder(folderId).catch((err) =>
        console.warn('[Supabase Sync] delete folder error:', err)
      );
    }

    return true;
  }

  exportBackup(): StorageBackup {
    return {
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      items: this.getAll(),
      folders: this.getFolders(),
    };
  }

  importBackup(backupData: StorageBackup): boolean {
    if (!backupData || !Array.isArray(backupData.items)) {
      throw new Error('Invalid backup file format.');
    }

    const existingItems = this.getAll();
    const existingIds = new Set(existingItems.map((i) => i.id));

    const merged = [...existingItems];
    for (const item of backupData.items) {
      if (item && item.id && item.type) {
        if (existingIds.has(item.id)) {
          const idx = merged.findIndex((i) => i.id === item.id);
          merged[idx] = item;
        } else {
          merged.push(item);
        }
      }
    }

    this.safeSave(STORAGE_KEYS.ITEMS, merged);

    if (Array.isArray(backupData.folders)) {
      const existingFolders = this.getFolders();
      const folderIds = new Set(existingFolders.map((f) => f.id));
      const mergedFolders = [...existingFolders];
      for (const folder of backupData.folders) {
        if (!folderIds.has(folder.id)) {
          mergedFolders.push(folder);
        }
      }
      this.safeSave(STORAGE_KEYS.FOLDERS, mergedFolders);
    }

    return true;
  }

  getMetadata(): StorageMetadata {
    const items = this.getAll();
    let bytes = 0;
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.ITEMS) || '';
      bytes = new Blob([raw]).size;
    } catch {
      bytes = 0;
    }

    return {
      version: '1.0.0',
      lastUpdated: new Date().toISOString(),
      itemCount: items.length,
      storageUsedBytes: bytes,
      storageQuotaBytes: 5 * 1024 * 1024,
    };
  }

  isCloudConnected(): boolean {
    return supabaseStorage.isAvailable();
  }

  async syncWithCloud(): Promise<{ pulled: number; pushed: number }> {
    if (!supabaseStorage.isAvailable()) {
      return { pulled: 0, pushed: 0 };
    }

    try {
      const cloudItems = await supabaseStorage.fetchCloudItems();
      const cloudFolders = await supabaseStorage.fetchCloudFolders();
      const localItems = this.getAll();
      const localFolders = this.getFolders();

      // 1. Merge Cloud Items into Local
      const itemMap = new Map<string, QRConfig>();
      for (const item of localItems) {
        itemMap.set(item.id, item);
      }
      let pulled = 0;
      for (const cloudItem of cloudItems) {
        const existing = itemMap.get(cloudItem.id);
        if (
          !existing ||
          new Date(cloudItem.updatedAt || cloudItem.createdAt) >=
            new Date(existing.updatedAt || existing.createdAt)
        ) {
          itemMap.set(cloudItem.id, cloudItem);
          pulled++;
        }
      }
      this.safeSave(STORAGE_KEYS.ITEMS, Array.from(itemMap.values()));

      // 2. Merge Folders
      const folderMap = new Map<string, QRFolder>();
      for (const f of localFolders) {
        folderMap.set(f.id, f);
      }
      for (const cf of cloudFolders) {
        folderMap.set(cf.id, cf);
      }
      this.safeSave(STORAGE_KEYS.FOLDERS, Array.from(folderMap.values()));

      // 3. Push any local items not yet in Cloud
      const cloudIds = new Set(cloudItems.map((c) => c.id));
      let pushed = 0;
      for (const item of localItems) {
        if (!cloudIds.has(item.id)) {
          await supabaseStorage.upsertCloudItem(item);
          pushed++;
        }
      }

      return { pulled, pushed };
    } catch (err) {
      console.error('[Supabase Sync] Sync failed:', err);
      return { pulled: 0, pushed: 0 };
    }
  }

  clearAll(): void {
    localStorage.removeItem(STORAGE_KEYS.ITEMS);
    localStorage.removeItem(STORAGE_KEYS.FOLDERS);
    localStorage.removeItem(STORAGE_KEYS.TRASH);
  }
}

export const storageService = new LocalStorageService();
