import React from 'react';
import {
  Plus,
  QrCode,
  FolderKanban,
  Zap,
  BarChart3,
  CreditCard,
  Settings,
  HelpCircle,
  Shield,
  FileText,
  X,
  HardDrive,
} from 'lucide-react';
import { storageService } from '../../services/storage';

interface SidebarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  isOpen: boolean;
  onClose: () => void;
  onCreateNew: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentPage,
  onNavigate,
  isOpen,
  onClose,
  onCreateNew,
}) => {
  const meta = storageService.getMetadata();

  const navItems = [
    { id: 'studio', label: 'QR Studio', icon: QrCode, badge: 'Editor' },
    { id: 'library', label: 'My QR Codes', icon: FolderKanban },
    { id: 'dynamic', label: 'Dynamic QR', icon: Zap, badge: 'Pro' },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'pricing', label: 'Pricing Plans', icon: CreditCard },
  ];

  const secondaryNav = [
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'help', label: 'Help & Docs', icon: HelpCircle },
    { id: 'privacy', label: 'Privacy Policy', icon: Shield },
    { id: 'terms', label: 'Terms of Service', icon: FileText },
  ];

  const handleItemClick = (id: string) => {
    onNavigate(id);
    onClose();
  };

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed lg:static top-0 bottom-0 left-0 z-40 w-64 bg-white dark:bg-google-dark-surface border-r border-google-border dark:border-google-dark-border flex flex-col justify-between p-4 transition-transform duration-200 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          {/* Mobile Close button */}
          <div className="flex items-center justify-between pb-3 mb-2 lg:hidden border-b border-google-border dark:border-google-dark-border">
            <span className="font-bold text-sm text-google-text dark:text-google-dark-text">
              Navigation Menu
            </span>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-google-secondary hover:bg-google-hover"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Primary "+ Create QR code" Google Drive-Style Pill Button */}
          <div className="mb-6 pt-1">
            <button
              type="button"
              onClick={() => {
                onCreateNew();
                onClose();
              }}
              className="w-full py-3 px-4 rounded-2xl bg-white dark:bg-google-dark-elevated hover:bg-google-hover dark:hover:bg-google-dark-hover border border-google-border dark:border-google-dark-border text-google-text dark:text-google-dark-text shadow-google-sm hover:shadow-google-md transition-all flex items-center gap-3 font-semibold text-xs tracking-wide group"
            >
              <div className="w-7 h-7 rounded-full bg-blue-100 dark:bg-blue-900/40 text-google-blue flex items-center justify-center transition-transform group-hover:scale-110">
                <Plus className="w-4 h-4 stroke-[2.5]" />
              </div>
              <span>Create QR code</span>
            </button>
          </div>

          {/* Main Navigation List */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleItemClick(item.id)}
                  className={`w-full py-2.5 px-3.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-colors ${
                    isActive
                      ? 'bg-blue-50 dark:bg-blue-950/40 text-google-blue dark:text-google-blue-dark font-bold'
                      : 'text-google-secondary dark:text-google-dark-secondary hover:bg-google-hover dark:hover:bg-google-dark-hover hover:text-google-text'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-google-blue' : ''}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span
                      className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${
                        isActive
                          ? 'bg-google-blue text-white'
                          : 'bg-gray-100 dark:bg-google-dark-elevated text-google-secondary'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Section */}
        <div className="pt-4 border-t border-google-border dark:border-google-dark-border space-y-3">
          <nav className="space-y-0.5">
            {secondaryNav.map((item) => {
              const Icon = item.icon;
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleItemClick(item.id)}
                  className={`w-full py-2 px-3.5 rounded-lg text-xs font-medium flex items-center gap-3 transition-colors ${
                    isActive
                      ? 'text-google-blue font-bold bg-blue-50/50'
                      : 'text-google-secondary dark:text-google-dark-secondary hover:text-google-text hover:bg-google-hover'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="p-3 rounded-xl bg-gray-50 dark:bg-google-dark-elevated border border-google-border/60 text-[11px] text-google-secondary">
            <div className="flex items-center justify-between mb-1.5 font-medium">
              <span className="flex items-center gap-1.5">
                <HardDrive className="w-3.5 h-3.5 text-google-blue" />
                <span>Local Storage</span>
              </span>
              <span className="font-mono">{meta.itemCount} items</span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-google-blue h-full rounded-full transition-all"
                style={{
                  width: `${Math.min(
                    100,
                    Math.max(4, (meta.storageUsedBytes / meta.storageQuotaBytes) * 100)
                  )}%`,
                }}
              />
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
