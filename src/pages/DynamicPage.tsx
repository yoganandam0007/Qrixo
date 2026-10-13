import React, { useState, useEffect } from 'react';
import { dynamicQRService } from '../services/dynamicQRService';
import type { DynamicQRLink } from '../services/dynamicQRService';
import { DynamicQRModal } from '../components/dynamic/DynamicQRModal';
import {
  Zap,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Plus,
  Play,
  Pause,
  Edit2,
  Trash2,
  BarChart3,
  QrCode,
  AlertCircle,
  Palette,
  RefreshCw,
  Loader2,
  Globe,
} from 'lucide-react';

interface DynamicPageProps {
  onNavigateToAnalytics: () => void;
  onEditInStudio?: (link: DynamicQRLink) => void;
}

export const DynamicPage: React.FC<DynamicPageProps> = ({
  onNavigateToAnalytics,
  onEditInStudio,
}) => {
  const [links, setLinks] = useState<DynamicQRLink[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDestination, setNewDestination] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // View QR Modal
  const [viewingQRLink, setViewingQRLink] = useState<DynamicQRLink | null>(null);

  // Edit destination modal
  const [editingLink, setEditingLink] = useState<DynamicQRLink | null>(null);
  const [editDestinationUrl, setEditDestinationUrl] = useState('');

  // Base URL modal for mobile phone testing
  const [isBaseUrlOpen, setIsBaseUrlOpen] = useState(false);
  const [baseUrlInput, setBaseUrlInput] = useState(() => dynamicQRService.getBaseUrl());

  const loadLinks = async () => {
    setIsLoading(true);
    try {
      setLinks(dynamicQRService.getLinks());
      const cloudLinks = await dynamicQRService.fetchCloudLinks();
      setLinks(cloudLinks);
    } catch {
      // Fallback already populated
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadLinks();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    try {
      const created = await dynamicQRService.createLink(newTitle, newDestination);
      setNewTitle('');
      setNewDestination('');
      setIsCreateOpen(false);
      setLinks(dynamicQRService.getLinks());
      setViewingQRLink(created);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to create dynamic link');
    }
  };

  const handleToggleActive = async (id: string) => {
    await dynamicQRService.toggleActive(id);
    setLinks(dynamicQRService.getLinks());
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this dynamic link? Any printed codes using it will become inactive.')) {
      await dynamicQRService.deleteLink(id);
      setLinks(dynamicQRService.getLinks());
    }
  };

  const handleUpdateDestination = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLink) return;
    try {
      await dynamicQRService.updateDestination(editingLink.id, editDestinationUrl);
      setEditingLink(null);
      setLinks(dynamicQRService.getLinks());
    } catch (err: any) {
      alert(err?.message || 'Failed to update destination');
    }
  };

  const handleSaveBaseUrl = (e: React.FormEvent) => {
    e.preventDefault();
    dynamicQRService.setBaseUrl(baseUrlInput);
    setIsBaseUrlOpen(false);
  };

  const handleResetBaseUrl = () => {
    dynamicQRService.setBaseUrl('');
    setBaseUrlInput(dynamicQRService.getBaseUrl());
    setIsBaseUrlOpen(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-6 border-b border-google-border dark:border-google-dark-border gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
              Pro Routing Engine
            </span>
            <span className="text-xs text-google-secondary dark:text-google-dark-secondary">
              Editable Targets & Real Telemetry
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-google-text dark:text-google-dark-text tracking-tight">
            Dynamic QR Codes
          </h1>
          <p className="text-xs text-google-secondary dark:text-google-dark-secondary mt-1 max-w-2xl leading-relaxed">
            Update your destination URL anytime without reprinting your flyers, packaging, or business cards.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadLinks}
            disabled={isLoading}
            type="button"
            className="p-2 rounded-xl border border-google-border dark:border-google-dark-border hover:bg-google-hover dark:hover:bg-google-dark-hover text-google-secondary transition-colors"
            title="Refresh links from database"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-google-blue' : ''}`} />
          </button>

          <button
            onClick={() => {
              setBaseUrlInput(dynamicQRService.getBaseUrl());
              setIsBaseUrlOpen(true);
            }}
            type="button"
            className="p-2 rounded-xl border border-google-border dark:border-google-dark-border hover:bg-google-hover dark:hover:bg-google-dark-hover text-google-secondary transition-colors"
            title="Configure Routing Base URL (for phone testing over Wi-Fi or custom domain)"
          >
            <Globe className="w-4 h-4 text-google-secondary" />
          </button>

          <button
            onClick={onNavigateToAnalytics}
            type="button"
            className="px-3.5 py-2 rounded-xl border border-google-border dark:border-google-dark-border hover:bg-google-hover dark:hover:bg-google-dark-hover text-xs font-medium text-google-text dark:text-google-dark-text transition-colors inline-flex items-center gap-1.5"
          >
            <BarChart3 className="w-4 h-4 text-google-blue" />
            <span>View Analytics</span>
          </button>

          <button
            onClick={() => setIsCreateOpen(true)}
            type="button"
            className="px-4 py-2 rounded-xl bg-google-blue hover:bg-google-blue-hover text-white text-xs font-medium shadow-sm transition-colors inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Create Dynamic QR</span>
          </button>
        </div>
      </div>

      {/* Static vs Dynamic Comparison Educational Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Static Card */}
        <div className="bg-white dark:bg-google-dark-surface rounded-2xl border border-google-border dark:border-google-dark-border p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-google-dark-elevated text-google-secondary flex items-center justify-center">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-google-text dark:text-google-dark-text">
                Static QR Code
              </h3>
              <p className="text-xs text-google-secondary">Permanent Direct Encoding</p>
            </div>
          </div>
          <ul className="space-y-2.5 text-xs text-google-secondary dark:text-google-dark-secondary">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-google-success shrink-0 mt-0.5" />
              <span>Encodes data directly into pixels. Never expires, zero server dependency.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-google-success shrink-0 mt-0.5" />
              <span>Free forever with zero sign-up required.</span>
            </li>
            <li className="flex items-start gap-2">
              <XCircle className="w-4 h-4 text-google-secondary shrink-0 mt-0.5" />
              <span>Cannot be edited after printing. Requires reprinting if URL changes.</span>
            </li>
            <li className="flex items-start gap-2">
              <XCircle className="w-4 h-4 text-google-secondary shrink-0 mt-0.5" />
              <span>No scan counts or visitor demographics tracking.</span>
            </li>
          </ul>
        </div>

        {/* Dynamic Card */}
        <div className="bg-white dark:bg-google-dark-surface rounded-2xl border border-blue-200 dark:border-blue-900/60 p-6 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 bg-google-blue text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl uppercase tracking-wider">
            Pro Engine
          </div>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-950/40 text-google-blue flex items-center justify-center">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-google-text dark:text-google-dark-text">
                Dynamic QR Code
              </h3>
              <p className="text-xs text-google-secondary">Cloud-Routed Smart Redirection</p>
            </div>
          </div>
          <ul className="space-y-2.5 text-xs text-google-secondary dark:text-google-dark-secondary">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-google-blue shrink-0 mt-0.5" />
              <span>Editable destination URL anytime without reprinting.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-google-blue shrink-0 mt-0.5" />
              <span>Pause, resume, or redirect campaigns instantly.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-google-blue shrink-0 mt-0.5" />
              <span>Real scan metrics: total scans, device types, locations, and time of day.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-google-blue shrink-0 mt-0.5" />
              <span>Protocol validation blocks malicious script injection.</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Dynamic Links Management Table */}
      <div className="bg-white dark:bg-google-dark-surface rounded-2xl border border-google-border dark:border-google-dark-border p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-google-border dark:border-google-dark-border">
          <div className="flex items-center gap-2">
            <h2 className="font-bold text-sm text-google-text dark:text-google-dark-text">
              Active Dynamic Routing Links ({links.length})
            </h2>
            {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin text-google-blue" />}
          </div>
          <span className="text-xs text-google-secondary">
            Click &ldquo;View QR&rdquo; to download or scan live dynamic codes
          </span>
        </div>

        {links.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-xs text-google-secondary">No dynamic links created yet.</p>
          </div>
        ) : (
          <div className="divide-y divide-google-border dark:divide-google-dark-border">
            {links.map((link) => (
              <div
                key={link.id}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        link.isActive ? 'bg-google-success' : 'bg-gray-400'
                      }`}
                    />
                    <h3 className="font-semibold text-sm text-google-text dark:text-google-dark-text">
                      {link.title}
                    </h3>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-gray-100 dark:bg-google-dark-elevated text-google-secondary">
                      {link.shortCode}
                    </span>
                    {!link.isActive && (
                      <span className="text-[10px] font-semibold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded">
                        Paused
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-xs text-google-secondary">
                    <span>Redirects to:</span>
                    <a
                      href={link.destinationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-google-blue hover:underline inline-flex items-center gap-1 font-mono truncate max-w-xs"
                    >
                      {link.destinationUrl}
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-google-blue">
                    {link.totalScans} real scans
                  </span>

                  {/* View QR Code Button */}
                  <button
                    onClick={() => setViewingQRLink(link)}
                    className="px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 text-xs font-semibold text-google-blue transition-colors inline-flex items-center gap-1.5"
                    title="View and download dynamic QR code"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    <span>View QR</span>
                  </button>

                  {/* Customize in Studio */}
                  {onEditInStudio && (
                    <button
                      onClick={() => onEditInStudio(link)}
                      className="p-1.5 rounded-lg border border-google-border dark:border-google-dark-border hover:bg-google-hover text-google-secondary hover:text-google-blue transition-colors"
                      title="Open & customize in Studio with CTA frames, colors, and logos"
                    >
                      <Palette className="w-3.5 h-3.5" />
                    </button>
                  )}

                  {/* Pause / Resume */}
                  <button
                    onClick={() => handleToggleActive(link.id)}
                    className="p-1.5 rounded-lg border border-google-border dark:border-google-dark-border hover:bg-google-hover text-google-secondary transition-colors"
                    title={link.isActive ? 'Pause Link' : 'Resume Link'}
                  >
                    {link.isActive ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  </button>

                  {/* Edit Destination */}
                  <button
                    onClick={() => {
                      setEditingLink(link);
                      setEditDestinationUrl(link.destinationUrl);
                    }}
                    className="p-1.5 rounded-lg border border-google-border dark:border-google-dark-border hover:bg-blue-50 text-google-blue transition-colors"
                    title="Change destination URL without reprinting"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>

                  {/* Delete */}
                  <button
                    onClick={() => handleDelete(link.id)}
                    className="p-1.5 rounded-lg border border-google-border dark:border-google-dark-border hover:bg-red-50 text-google-error transition-colors"
                    title="Delete link"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Dynamic QR Modal */}
      <DynamicQRModal
        link={viewingQRLink}
        isOpen={Boolean(viewingQRLink)}
        onClose={() => setViewingQRLink(null)}
        onEditInStudio={onEditInStudio}
      />

      {/* Create Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white dark:bg-google-dark-surface rounded-2xl border border-google-border p-6 max-w-md w-full shadow-xl">
            <h3 className="font-bold text-base text-google-text dark:text-google-dark-text mb-4">
              Create New Dynamic QR Link
            </h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1.5">
                  Link Campaign Title
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Summer Promo Flyers 2026"
                  className="w-full px-3.5 py-2 rounded-xl border border-google-border dark:border-google-dark-border text-sm focus:outline-none focus:border-google-blue bg-white dark:bg-google-dark-surface text-google-text dark:text-google-dark-text"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1.5">
                  Initial Destination URL
                </label>
                <input
                  type="text"
                  required
                  value={newDestination}
                  onChange={(e) => setNewDestination(e.target.value)}
                  placeholder="https://myshop.com/promo"
                  className="w-full px-3.5 py-2 rounded-xl border border-google-border dark:border-google-dark-border text-sm focus:outline-none focus:border-google-blue bg-white dark:bg-google-dark-surface text-google-text dark:text-google-dark-text"
                />
                <p className="text-[11px] text-google-secondary mt-1">
                  You can change this URL at any point later without re-downloading or reprinting the QR code.
                </p>
              </div>

              {errorMsg && (
                <div className="p-3 rounded-xl bg-red-50 text-google-error text-xs flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-google-border">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-2 rounded-xl border border-google-border dark:border-google-dark-border text-xs font-medium text-google-text dark:text-google-dark-text hover:bg-google-hover dark:hover:bg-google-dark-hover transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-google-blue hover:bg-google-blue-hover text-white text-xs font-medium"
                >
                  Create Dynamic Link
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Destination Modal */}
      {editingLink && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white dark:bg-google-dark-surface rounded-2xl border border-google-border dark:border-google-dark-border p-6 max-w-md w-full shadow-xl">
            <h3 className="font-bold text-base text-google-text dark:text-google-dark-text mb-2">
              Update Destination URL
            </h3>
            <p className="text-xs text-google-secondary dark:text-google-dark-secondary mb-4">
              Updating &ldquo;{editingLink.title}&rdquo;. Any physical QR codes already printed will immediately redirect to the new destination.
            </p>
            <form onSubmit={handleUpdateDestination} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1.5">
                  New Destination URL
                </label>
                <input
                  type="text"
                  required
                  value={editDestinationUrl}
                  onChange={(e) => setEditDestinationUrl(e.target.value)}
                  placeholder="https://example.com/new-link"
                  className="w-full px-3.5 py-2 rounded-xl border border-google-border dark:border-google-dark-border text-sm focus:outline-none focus:border-google-blue bg-white dark:bg-google-dark-surface text-google-text dark:text-google-dark-text"
                  autoFocus
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-google-border dark:border-google-dark-border">
                <button
                  type="button"
                  onClick={() => setEditingLink(null)}
                  className="px-4 py-2 rounded-xl border border-google-border dark:border-google-dark-border text-xs font-medium text-google-text dark:text-google-dark-text hover:bg-google-hover dark:hover:bg-google-dark-hover transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-google-blue hover:bg-google-blue-hover text-white text-xs font-medium"
                >
                  Update Target
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Base URL Configuration Modal for Mobile Testing */}
      {isBaseUrlOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white dark:bg-google-dark-surface rounded-2xl border border-google-border dark:border-google-dark-border p-6 max-w-md w-full shadow-xl">
            <div className="flex items-center gap-2 mb-2">
              <span className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-google-blue">
                <Globe className="w-5 h-5" />
              </span>
              <h3 className="font-bold text-base text-google-text dark:text-google-dark-text">
                Dynamic Routing Base URL
              </h3>
            </div>
            <p className="text-xs text-google-secondary dark:text-google-dark-secondary mb-4 leading-relaxed">
              When scanning dynamic QR codes from a physical mobile phone connected to the same Wi-Fi network, replace <span className="font-mono font-semibold text-google-text dark:text-google-dark-text">localhost</span> with your computer&apos;s local IP address (e.g. <span className="font-mono text-google-blue">http://192.168.1.15:5173</span>) or your deployed production domain.
            </p>
            <form onSubmit={handleSaveBaseUrl} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-google-text dark:text-google-dark-text mb-1.5">
                  Base Host URL
                </label>
                <input
                  type="text"
                  required
                  value={baseUrlInput}
                  onChange={(e) => setBaseUrlInput(e.target.value)}
                  placeholder="e.g. http://192.168.1.15:5173"
                  className="w-full px-3.5 py-2 rounded-xl border border-google-border dark:border-google-dark-border text-sm font-mono focus:outline-none focus:border-google-blue bg-white dark:bg-google-dark-surface text-google-text dark:text-google-dark-text"
                  autoFocus
                />
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-google-border dark:border-google-dark-border">
                <button
                  type="button"
                  onClick={handleResetBaseUrl}
                  className="px-3 py-1.5 rounded-xl text-xs font-medium text-google-secondary hover:text-google-text dark:hover:text-google-dark-text transition-colors"
                >
                  Reset to Default
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsBaseUrlOpen(false)}
                    className="px-4 py-2 rounded-xl border border-google-border dark:border-google-dark-border text-xs font-medium text-google-text dark:text-google-dark-text hover:bg-google-hover dark:hover:bg-google-dark-hover transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-google-blue hover:bg-google-blue-hover text-white text-xs font-medium"
                  >
                    Save URL
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
