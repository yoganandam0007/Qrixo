import React, { useState } from 'react';
import {
  Menu,
  Search,
  HelpCircle,
  Sun,
  Moon,
  Plus,
  User,
} from 'lucide-react';

interface TopBarProps {
  onToggleSidebar: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onNavigate: (page: string) => void;
  onCreateNew: () => void;
  onOpenAuth: () => void;
  currentUser: { name: string; email: string; plan?: 'free' | 'pro' | 'business' } | null;
}

export const TopBar: React.FC<TopBarProps> = ({
  onToggleSidebar,
  theme,
  onToggleTheme,
  onNavigate,
  onCreateNew,
  onOpenAuth,
  currentUser,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onNavigate('library');
    }
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-white dark:bg-google-dark-surface border-b border-google-border dark:border-google-dark-border px-4 sm:px-6 flex items-center justify-between shadow-2xs">
      {/* Left: Mobile hamburger + Qrixo Brand Wordmark */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="p-2 rounded-xl text-google-secondary hover:bg-google-hover dark:hover:bg-google-dark-hover transition-colors lg:hidden"
          title="Toggle Navigation Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className="flex items-center gap-2.5 text-left group"
        >
          {/* Original Qrixo Geometric Logo */}
          <div className="w-9 h-9 rounded-xl bg-google-blue flex items-center justify-center shadow-xs transition-transform group-hover:scale-105">
            <svg
              className="w-5 h-5 text-white"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="3" width="7" height="7" rx="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1.5" />
              <rect x="14" y="14" width="4" height="4" rx="0.5" />
              <circle cx="19" cy="19" r="1.5" fill="currentColor" />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-lg text-google-text dark:text-google-dark-text tracking-tight font-sans">
                Qrixo
              </span>
              <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-blue-100 text-google-blue dark:bg-blue-950 dark:text-google-blue-dark">
                STUDIO
              </span>
            </div>
            <p className="text-[10px] text-google-secondary dark:text-google-dark-secondary -mt-0.5 hidden sm:block">
              Professional QR Suite
            </p>
          </div>
        </button>
      </div>

      {/* Center: Search / Quick Nav bar */}
      <div className="hidden md:flex flex-1 max-w-md mx-6">
        <form onSubmit={handleSearchSubmit} className="w-full relative">
          <Search className="w-4 h-4 text-google-secondary absolute left-3.5 top-2.5 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search saved QR codes, folders, or tags..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-transparent hover:border-google-border focus:border-google-blue bg-gray-100 dark:bg-google-dark-elevated text-xs text-google-text dark:text-google-dark-text focus:bg-white dark:focus:bg-google-dark-surface focus:outline-none transition-all shadow-inner"
          />
        </form>
      </div>

      {/* Right Controls: Theme Toggle, Help, Create Button, Profile */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onNavigate('help')}
          className="p-2 rounded-xl text-google-secondary hover:bg-google-hover dark:hover:bg-google-dark-hover transition-colors"
          title="Help & Technical Documentation"
        >
          <HelpCircle className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          className="p-2 rounded-xl text-google-secondary hover:bg-google-hover dark:hover:bg-google-dark-hover transition-colors"
          title={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
        >
          {theme === 'dark' ? (
            <Sun className="w-5 h-5 text-amber-400" />
          ) : (
            <Moon className="w-5 h-5" />
          )}
        </button>

        <button
          type="button"
          onClick={onCreateNew}
          className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-google-blue hover:bg-google-blue-hover text-white text-xs font-semibold shadow-xs transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Create QR</span>
        </button>

        <button
          type="button"
          onClick={onOpenAuth}
          className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-google-hover dark:hover:bg-google-dark-hover transition-colors ml-1"
          title={currentUser ? `Signed in as ${currentUser.name} (${(currentUser.plan || 'free').toUpperCase()})` : 'Sign In'}
        >
          {currentUser ? (
            <>
              <div className="w-8 h-8 rounded-full bg-google-blue text-white font-bold text-xs flex items-center justify-center shadow-2xs">
                {currentUser.name.charAt(0).toUpperCase()}
              </div>
              <span className={`hidden sm:inline-block text-[10px] font-bold px-1.5 py-0.5 rounded uppercase ${
                currentUser.plan === 'pro'
                  ? 'bg-blue-100 text-google-blue dark:bg-blue-950/60 dark:text-blue-300'
                  : currentUser.plan === 'business'
                  ? 'bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300'
                  : 'bg-gray-100 text-gray-600 dark:bg-google-dark-elevated dark:text-gray-400'
              }`}>
                {currentUser.plan || 'Free'}
              </span>
            </>
          ) : (
            <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-google-dark-elevated text-google-secondary flex items-center justify-center">
              <User className="w-4 h-4" />
            </div>
          )}
        </button>
      </div>
    </header>
  );
};
