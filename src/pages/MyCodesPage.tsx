import React, { useState, useEffect } from 'react';
import type { QRConfig } from '../types/qr';
import type { QRFolder, StorageMetadata } from '../types/storage';
import { storageService } from '../services/storage';
import {
  Folder,
  Plus,
  Search,
  Filter,
  ArrowUpDown,
  LayoutGrid,
  List,
  Edit2,
  Copy,
  Trash2,
  Download,
  Calendar,
  AlertTriangle,
  Upload,
  HardDrive,
  FolderPlus,
  Share2,
} from 'lucide-react';
import { ExportModal } from '../components/studio/ExportModal';
import { ShareModal } from '../components/studio/ShareModal';
import { encodeQRData } from '../utils/encoders';

interface MyCodesPageProps {
  onEditInStudio: (config: QRConfig) => void;
  onCreateNew: () => void;
}

export const MyCodesPage: React.FC<MyCodesPageProps> = ({
  onEditInStudio,
  onCreateNew,
}) => {
  const [items, setItems] = useState<QRConfig[]>([]);
  const [folders, setFolders] = useState<QRFolder[]>([]);
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'date_desc' | 'date_asc' | 'name_asc'>('date_desc');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [metadata, setMetadata] = useState<StorageMetadata | null>(null);

  // Modals & Active Actions
  const [itemToDelete, setItemToDelete] = useState<QRConfig | null>(null);
  const [itemToRename, setItemToRename] = useState<QRConfig | null>(null);
  const [renameTitle, setRenameTitle] = useState('');
  const [itemToExport, setItemToExport] = useState<QRConfig | null>(null);
  const [itemToShare, setItemToShare] = useState<QRConfig | null>(null);
  const [isNewFolderOpen, setIsNewFolderOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  // Load from Storage
  const loadData = () => {
    const allItems = storageService.getAll();
    const allFolders = storageService.getFolders();
    setItems(allItems);
    setFolders(allFolders);
    setMetadata(storageService.getMetadata());
  };

  useEffect(() => {
    loadData();
    const handlePlanChange = () => {
      loadData();
    };
    window.addEventListener('qrixo_plan_changed', handlePlanChange);
    return () => {
      window.removeEventListener('qrixo_plan_changed', handlePlanChange);
    };
  }, []);

  // Filter and Sort Items
  const filteredItems = items
    .filter((item) => {
      if (selectedFolderId && item.folderId !== selectedFolderId) return false;
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesTitle = item.title.toLowerCase().includes(query);
        const matchesType = item.type.toLowerCase().includes(query);
        const matchesTags = item.tags?.some((t) => t.toLowerCase().includes(query));
        return matchesTitle || matchesType || matchesTags;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'name_asc') {
        return a.title.localeCompare(b.title);
      }
      if (sortBy === 'date_asc') {
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }
      return new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime();
    });

  // Action handlers
  const handleDelete = () => {
    if (!itemToDelete) return;
    storageService.delete(itemToDelete.id);
    setItemToDelete(null);
    loadData();
  };

  const handleDuplicate = (id: string) => {
    const storageLimit = storageService.getStorageLimit();
    if (items.length >= storageLimit) {
      alert(`Free plan storage limit reached (${storageLimit} static QR codes). Upgrade to Pro for unlimited storage.`);
      return;
    }
    try {
      storageService.duplicate(id);
      loadData();
    } catch (err: any) {
      alert(err?.message || 'Failed to duplicate QR code');
    }
  };

  const handleRenameSubmit = () => {
    if (!itemToRename || !renameTitle.trim()) return;
    storageService.update(itemToRename.id, { title: renameTitle.trim() });
    setItemToRename(null);
    loadData();
  };

  const handleCreateFolder = () => {
    if (!newFolderName.trim()) return;
    storageService.createFolder(newFolderName.trim());
    setNewFolderName('');
    setIsNewFolderOpen(false);
    loadData();
  };

  // Export all data to JSON
  const handleExportAllBackup = () => {
    const backup = storageService.exportBackup();
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `qrixo-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Import JSON backup
  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        storageService.importBackup(parsed);
        loadData();
      } catch (err) {
        alert('Failed to parse backup file. Please ensure it is a valid Qrixo JSON backup.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-6 border-b border-google-border dark:border-google-dark-border gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-bold text-google-text dark:text-google-dark-text tracking-tight">
              My QR Codes
            </h1>
            <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 ${
              items.length >= storageService.getStorageLimit() && storageService.getStorageLimit() !== Infinity
                ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300'
                : 'bg-blue-50 text-google-blue dark:bg-blue-950/40 dark:text-google-blue-dark'
            }`}>
              <HardDrive className="w-3 h-3" />
              <span>
                {items.length} / {storageService.getStorageLimit() === Infinity ? '∞' : `${storageService.getStorageLimit()} QRs`}
              </span>
            </span>
          </div>
          <p className="text-xs text-google-secondary dark:text-google-dark-secondary mt-1">
            Google Drive-inspired private library with local persistence and tag organization.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label className="cursor-pointer px-3 py-2 rounded-xl border border-google-border dark:border-google-dark-border hover:bg-google-hover dark:hover:bg-google-dark-hover text-xs font-medium text-google-text dark:text-google-dark-text transition-colors inline-flex items-center gap-1.5">
            <Upload className="w-3.5 h-3.5" />
            <span>Restore Backup</span>
            <input
              type="file"
              accept=".json"
              onChange={handleImportBackup}
              className="hidden"
            />
          </label>

          <button
            onClick={handleExportAllBackup}
            type="button"
            className="px-3 py-2 rounded-xl border border-google-border dark:border-google-dark-border hover:bg-google-hover dark:hover:bg-google-dark-hover text-xs font-medium text-google-text dark:text-google-dark-text transition-colors inline-flex items-center gap-1.5"
            title="Download full JSON backup of all codes and folders"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Backup</span>
          </button>

          <button
            onClick={onCreateNew}
            type="button"
            className="px-4 py-2 rounded-xl bg-google-blue hover:bg-google-blue-hover text-white text-xs font-medium shadow-sm transition-colors inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Create New QR</span>
          </button>
        </div>
      </div>

      {/* Free Plan Storage Limit Notice */}
      {items.length >= storageService.getStorageLimit() && storageService.getStorageLimit() !== Infinity && (
        <div className="mb-6 p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs text-amber-900 dark:text-amber-200">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            <div>
              <span className="font-bold">Free Plan Limit Reached (10 / 10 Static QR Codes).</span>
              <p className="text-[11px] text-amber-800 dark:text-amber-300 mt-0.5">
                You have reached your 10 free static QR codes limit. Upgrade to Pro Studio for unlimited storage, or delete an old QR code.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => { window.location.hash = 'pricing'; }}
            className="px-3.5 py-1.5 rounded-xl bg-google-blue text-white text-xs font-semibold hover:bg-google-blue-hover transition-colors shrink-0 shadow-xs"
          >
            Upgrade to Pro (₹29/mo)
          </button>
        </div>
      )}

      {/* Folders Row */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-google-text dark:text-google-dark-text flex items-center gap-1.5">
            <Folder className="w-4 h-4 text-google-blue" />
            Workspaces & Folders
          </span>
          <button
            onClick={() => setIsNewFolderOpen(true)}
            className="text-xs text-google-blue hover:underline inline-flex items-center gap-1 font-medium"
          >
            <FolderPlus className="w-3.5 h-3.5" />
            New Folder
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedFolderId(null)}
            className={`px-3.5 py-2 rounded-xl border text-xs font-medium transition-all ${
              selectedFolderId === null
                ? 'bg-google-blue text-white border-google-blue shadow-xs'
                : 'bg-white dark:bg-google-dark-surface border-google-border dark:border-google-dark-border hover:bg-google-hover text-google-text dark:text-google-dark-text'
            }`}
          >
            All Items ({items.length})
          </button>

          {folders.map((folder) => {
            const count = items.filter((i) => i.folderId === folder.id).length;
            const isSelected = selectedFolderId === folder.id;
            return (
              <button
                key={folder.id}
                type="button"
                onClick={() => setSelectedFolderId(folder.id)}
                className={`px-3.5 py-2 rounded-xl border text-xs font-medium transition-all inline-flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-google-blue text-white border-google-blue shadow-xs'
                    : 'bg-white dark:bg-google-dark-surface border-google-border dark:border-google-dark-border hover:bg-google-hover text-google-text dark:text-google-dark-text'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: folder.color || '#1A73E8' }}
                />
                <span>{folder.name}</span>
                <span className="text-[10px] opacity-75">({count})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Search, Filter, Sort, View Controls */}
      <div className="bg-white dark:bg-google-dark-surface rounded-2xl border border-google-border dark:border-google-dark-border p-3.5 mb-6 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-google-secondary absolute left-3 top-2.5 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, type, or tags..."
            className="w-full pl-9 pr-3.5 py-1.5 rounded-xl border border-google-border dark:border-google-dark-border text-xs focus:outline-none focus:border-google-blue bg-gray-50/50 dark:bg-google-dark-elevated text-google-text dark:text-google-dark-text"
          />
        </div>

        {/* Filters and View toggles */}
        <div className="flex items-center flex-wrap gap-2 w-full md:w-auto justify-end">
          {/* Type Filter */}
          <div className="flex items-center gap-1.5 text-xs">
            <Filter className="w-3.5 h-3.5 text-google-secondary" />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-xs focus:outline-none focus:border-google-blue text-google-text dark:text-google-dark-text"
            >
              <option value="all">All Types</option>
              <option value="url">URL</option>
              <option value="wifi">Wi-Fi</option>
              <option value="vcard">vCard</option>
              <option value="upi">UPI</option>
              <option value="whatsapp">WhatsApp</option>
              <option value="event">Event</option>
              <option value="text">Text</option>
              <option value="email">Email</option>
              <option value="phone">Phone</option>
              <option value="sms">SMS</option>
              <option value="location">Location</option>
              <option value="app">App</option>
            </select>
          </div>

          {/* Sort By */}
          <div className="flex items-center gap-1.5 text-xs">
            <ArrowUpDown className="w-3.5 h-3.5 text-google-secondary" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-2.5 py-1.5 rounded-xl border border-google-border dark:border-google-dark-border bg-white dark:bg-google-dark-surface text-xs focus:outline-none focus:border-google-blue text-google-text dark:text-google-dark-text"
            >
              <option value="date_desc">Newest Modified</option>
              <option value="date_asc">Oldest Created</option>
              <option value="name_asc">Name (A-Z)</option>
            </select>
          </div>

          {/* View Mode Toggle */}
          <div className="flex items-center border border-google-border dark:border-google-dark-border rounded-xl p-0.5 bg-gray-50 dark:bg-google-dark-elevated">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg ${
                viewMode === 'grid'
                  ? 'bg-white dark:bg-google-dark-surface shadow-2xs text-google-blue'
                  : 'text-google-secondary'
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg ${
                viewMode === 'list'
                  ? 'bg-white dark:bg-google-dark-surface shadow-2xs text-google-blue'
                  : 'text-google-secondary'
              }`}
              title="List View"
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {filteredItems.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-google-dark-surface rounded-2xl border border-google-border dark:border-google-dark-border p-8">
          <div className="w-12 h-12 rounded-full bg-blue-50 dark:bg-blue-950/40 text-google-blue flex items-center justify-center mx-auto mb-3">
            <Search className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-google-text dark:text-google-dark-text">
            No QR Codes Found
          </h3>
          <p className="text-xs text-google-secondary dark:text-google-dark-secondary max-w-sm mx-auto mt-1">
            {searchQuery
              ? `No items match query "${searchQuery}". Try adjusting your filters.`
              : 'Your library is empty. Create your first customized QR code in the Studio!'}
          </p>
          <button
            onClick={onCreateNew}
            type="button"
            className="mt-4 px-4 py-2 rounded-xl bg-google-blue hover:bg-google-blue-hover text-white text-xs font-medium shadow-sm transition-colors inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Create QR Code</span>
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        /* Grid View */
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="bg-white dark:bg-google-dark-surface rounded-2xl border border-google-border dark:border-google-dark-border p-4 hover:border-google-blue hover:shadow-md transition-all flex flex-col justify-between group"
            >
              <div>
                {/* Header */}
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-gray-100 dark:bg-google-dark-elevated text-google-secondary">
                    {item.type}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setItemToShare(item)}
                      className="p-1.5 rounded-lg hover:bg-blue-50 text-google-secondary hover:text-google-blue transition-colors"
                      title="Share"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onEditInStudio(item)}
                      className="p-1.5 rounded-lg hover:bg-blue-50 text-google-secondary hover:text-google-blue transition-colors"
                      title="Edit in Studio"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDuplicate(item.id)}
                      className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-google-dark-elevated text-google-secondary hover:text-google-text transition-colors"
                      title="Duplicate"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setItemToDelete(item)}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-google-secondary hover:text-google-error transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* QR Visual Card */}
                <div
                  onClick={() => onEditInStudio(item)}
                  className="w-full h-36 rounded-xl flex items-center justify-center p-3 cursor-pointer transition-transform group-hover:scale-[1.02] border border-black/5"
                  style={{
                    backgroundColor: item.style?.transparentBackground
                      ? '#FFFFFF'
                      : item.style?.backgroundColor || '#FFFFFF',
                  }}
                >
                  <div
                    className="w-24 h-24 rounded-lg flex items-center justify-center border-2"
                    style={{
                      borderColor: item.style?.foregroundColor || '#1A73E8',
                    }}
                  >
                    <span
                      className="text-xs font-bold uppercase tracking-widest text-center px-1"
                      style={{ color: item.style?.foregroundColor || '#1A73E8' }}
                    >
                      {item.type}
                    </span>
                  </div>
                </div>

                {/* Title */}
                <div className="mt-3">
                  <h3
                    onClick={() => onEditInStudio(item)}
                    className="font-semibold text-sm text-google-text dark:text-google-dark-text truncate cursor-pointer hover:text-google-blue"
                  >
                    {item.title}
                  </h3>
                  <div className="flex items-center gap-2 text-[11px] text-google-secondary dark:text-google-dark-secondary mt-1">
                    <Calendar className="w-3 h-3" />
                    <span>{new Date(item.updatedAt || item.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>

                {/* Tags */}
                {item.tags && item.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2.5">
                    {item.tags.map((t) => (
                      <span
                        key={t}
                        className="text-[9px] px-1.5 py-0.5 rounded bg-gray-100 dark:bg-google-dark-elevated text-google-secondary font-mono"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Bottom Quick Download, Share & Rename */}
              <div className="mt-4 pt-3 border-t border-google-border/60 dark:border-google-dark-border/60 flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setItemToRename(item);
                    setRenameTitle(item.title);
                  }}
                  className="text-[11px] text-google-secondary hover:underline"
                >
                  Rename
                </button>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setItemToShare(item)}
                    className="inline-flex items-center gap-1 font-semibold text-google-secondary hover:text-google-blue transition-colors"
                    title="Share QR"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Share</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setItemToExport(item)}
                    className="inline-flex items-center gap-1 font-semibold text-google-blue hover:text-google-blue-hover transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* List View */
        <div className="bg-white dark:bg-google-dark-surface rounded-2xl border border-google-border dark:border-google-dark-border overflow-hidden shadow-sm">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 dark:bg-google-dark-elevated text-google-secondary border-b border-google-border dark:border-google-dark-border">
              <tr>
                <th className="py-3 px-4 font-semibold">Name</th>
                <th className="py-3 px-4 font-semibold">Type</th>
                <th className="py-3 px-4 font-semibold">Folder</th>
                <th className="py-3 px-4 font-semibold">Last Modified</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-google-border dark:divide-google-dark-border">
              {filteredItems.map((item) => {
                const folder = folders.find((f) => f.id === item.folderId);
                return (
                  <tr
                    key={item.id}
                    className="hover:bg-google-hover dark:hover:bg-google-dark-hover transition-colors"
                  >
                    <td className="py-3 px-4 font-semibold text-google-text dark:text-google-dark-text">
                      <button
                        onClick={() => onEditInStudio(item)}
                        className="hover:text-google-blue truncate max-w-xs block text-left"
                      >
                        {item.title}
                      </button>
                    </td>
                    <td className="py-3 px-4 uppercase font-bold text-[10px] text-google-secondary">
                      {item.type}
                    </td>
                    <td className="py-3 px-4 text-google-secondary">
                      {folder ? (
                        <span className="inline-flex items-center gap-1">
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: folder.color || '#1A73E8' }}
                          />
                          {folder.name}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="py-3 px-4 text-google-secondary">
                      {new Date(item.updatedAt || item.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => setItemToShare(item)}
                          className="p-1 rounded hover:bg-blue-50 text-google-secondary hover:text-google-blue transition-colors"
                          title="Share"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onEditInStudio(item)}
                          className="p-1 rounded hover:bg-blue-50 text-google-blue"
                          title="Edit"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setItemToExport(item)}
                          className="p-1 rounded hover:bg-gray-100 text-google-secondary"
                          title="Download"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDuplicate(item.id)}
                          className="p-1 rounded hover:bg-gray-100 text-google-secondary"
                          title="Duplicate"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setItemToDelete(item)}
                          className="p-1 rounded hover:bg-red-50 text-google-error"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Quota Notice */}
      <div className="mt-8 p-4 rounded-2xl border border-google-border dark:border-google-dark-border bg-gray-50/70 dark:bg-google-dark-surface flex flex-col sm:flex-row sm:items-center justify-between text-xs text-google-secondary gap-3">
        <div className="flex items-center gap-2">
          <HardDrive className="w-4 h-4 text-google-blue" />
          <span>
            Storage: {metadata ? (metadata.storageUsedBytes / 1024).toFixed(1) : '0'} KB used ({items.length} saved codes)
          </span>
        </div>
        <p className="text-[11px] leading-relaxed">
          Stored locally in your browser. Download a JSON backup to transfer your library across devices.
        </p>
      </div>

      {/* Delete Modal */}
      {itemToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white dark:bg-google-dark-surface rounded-2xl border border-google-border dark:border-google-dark-border p-6 max-w-sm w-full shadow-xl">
            <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-950/50 text-google-error flex items-center justify-center mb-3">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-base text-google-text dark:text-google-dark-text">
              Delete QR Code?
            </h3>
            <p className="text-xs text-google-secondary dark:text-google-dark-secondary mt-1">
              Are you sure you want to delete &ldquo;{itemToDelete.title}&rdquo;? It will be moved to trash and can be recovered if needed.
            </p>
            <div className="flex items-center justify-end gap-2 mt-6">
              <button
                type="button"
                onClick={() => setItemToDelete(null)}
                className="px-4 py-2 rounded-xl border border-google-border dark:border-google-dark-border text-xs font-medium text-google-text dark:text-google-dark-text hover:bg-google-hover dark:hover:bg-google-dark-hover transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="px-4 py-2 rounded-xl bg-google-error hover:bg-red-700 text-white text-xs font-medium shadow-sm transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rename Modal */}
      {itemToRename && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white dark:bg-google-dark-surface rounded-2xl border border-google-border dark:border-google-dark-border p-6 max-w-sm w-full shadow-xl">
            <h3 className="font-bold text-base text-google-text dark:text-google-dark-text mb-3">
              Rename QR Code
            </h3>
            <input
              type="text"
              value={renameTitle}
              onChange={(e) => setRenameTitle(e.target.value)}
              placeholder="Enter new name"
              className="w-full px-3.5 py-2.5 rounded-xl border border-google-border dark:border-google-dark-border bg-gray-50 dark:bg-google-dark-elevated text-google-text dark:text-google-dark-text placeholder:text-google-secondary/60 text-xs focus:outline-none focus:bg-white dark:focus:bg-google-dark-surface focus:ring-2 focus:ring-google-blue/20 focus:border-google-blue transition-all"
              autoFocus
            />
            <div className="flex items-center justify-end gap-2 mt-4">
              <button
                type="button"
                onClick={() => setItemToRename(null)}
                className="px-4 py-2 rounded-xl border border-google-border dark:border-google-dark-border text-xs font-medium text-google-text dark:text-google-dark-text hover:bg-google-hover dark:hover:bg-google-dark-hover transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleRenameSubmit}
                className="px-4 py-2 rounded-xl bg-google-blue hover:bg-google-blue-hover text-white text-xs font-medium shadow-sm transition-colors"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Folder Modal */}
      {isNewFolderOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white dark:bg-google-dark-surface rounded-2xl border border-google-border dark:border-google-dark-border p-6 max-w-sm w-full shadow-xl">
            <h3 className="font-bold text-base text-google-text dark:text-google-dark-text mb-3">
              Create New Folder
            </h3>
            <input
              type="text"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="Folder name (e.g. Marketing)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-google-border dark:border-google-dark-border bg-gray-50 dark:bg-google-dark-elevated text-google-text dark:text-google-dark-text placeholder:text-google-secondary/60 text-xs focus:outline-none focus:bg-white dark:focus:bg-google-dark-surface focus:ring-2 focus:ring-google-blue/20 focus:border-google-blue transition-all"
              autoFocus
            />
            <div className="flex items-center justify-end gap-2 mt-4">
              <button
                type="button"
                onClick={() => setIsNewFolderOpen(false)}
                className="px-4 py-2 rounded-xl border border-google-border dark:border-google-dark-border text-xs font-medium text-google-text dark:text-google-dark-text hover:bg-google-hover dark:hover:bg-google-dark-hover transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreateFolder}
                className="px-4 py-2 rounded-xl bg-google-blue hover:bg-google-blue-hover text-white text-xs font-medium shadow-sm transition-colors"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}

      {itemToExport && (
        <ExportModal
          isOpen={true}
          onClose={() => setItemToExport(null)}
          payload={encodeQRData(itemToExport.type, itemToExport.data).encoded}
          style={itemToExport.style}
          defaultTitle={itemToExport.title}
        />
      )}

      {itemToShare && (
        <ShareModal
          isOpen={true}
          onClose={() => setItemToShare(null)}
          title={itemToShare.title}
          payload={encodeQRData(itemToShare.type, itemToShare.data).encoded}
          style={itemToShare.style}
        />
      )}
    </div>
  );
};
