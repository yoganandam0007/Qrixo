import type { QRConfig } from './qr';

export interface QRFolder {
  id: string;
  name: string;
  color?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StorageMetadata {
  version: string;
  lastUpdated: string;
  itemCount: number;
  storageUsedBytes: number;
  storageQuotaBytes: number;
}

export interface StorageBackup {
  version: string;
  exportedAt: string;
  items: QRConfig[];
  folders: QRFolder[];
}
