import { useState, useEffect } from 'react';
import { TopBar } from './components/layout/TopBar';
import { Sidebar } from './components/layout/Sidebar';
import { AuthModal } from './components/layout/AuthModal';
import { LandingPage } from './pages/LandingPage';
import { StudioPage } from './pages/StudioPage';
import { MyCodesPage } from './pages/MyCodesPage';
import { DynamicPage } from './pages/DynamicPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { PricingPage } from './pages/PricingPage';
import { SettingsPage } from './pages/SettingsPage';
import { HelpPage } from './pages/HelpPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { TermsPage } from './pages/TermsPage';
import { RedirectPage } from './pages/RedirectPage';
import { storageService } from './services/storage';
import { supabaseStorage } from './services/supabaseStorage';
import { dynamicQRService } from './services/dynamicQRService';
import type { DynamicQRLink } from './services/dynamicQRService';
import type { QRConfig } from './types/qr';

const getRedirectCode = (): string | null => {
  const hash = window.location.hash.replace(/^#\/?/, '');
  if (hash.startsWith('r/')) {
    const raw = hash.substring(2).split('?')[0].split('/')[0];
    return raw ? decodeURIComponent(raw) : null;
  }
  const pathname = window.location.pathname.replace(/^\/?/, '');
  if (pathname.startsWith('r/')) {
    const raw = pathname.substring(2).split('?')[0].split('/')[0];
    return raw ? decodeURIComponent(raw) : null;
  }
  return null;
};

export function App() {
  // Check if current URL is a dynamic QR redirect route (#/r/:code)
  const [redirectCode, setRedirectCode] = useState<string | null>(getRedirectCode);

  // Theme state
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('qrixo_theme');
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  // Current page routing state with hash sync
  const [currentPage, setCurrentPage] = useState<string>(() => {
    const hash = window.location.hash.replace(/^#\/?/, '');
    const validPages = [
      'landing',
      'studio',
      'library',
      'dynamic',
      'analytics',
      'pricing',
      'settings',
      'help',
      'privacy',
      'terms',
    ];
    return validPages.includes(hash) ? hash : 'landing';
  });

  // Active configuration loaded into Studio (e.g. from Library or Template)
  const [activeStudioConfig, setActiveStudioConfig] = useState<QRConfig | null>(null);

  // User state
  const [user, setUser] = useState<{
    name: string;
    email: string;
    plan?: 'free' | 'pro' | 'business';
    totalLogins?: number;
    lastSignInAt?: string;
  } | null>(() => {
    try {
      const saved = localStorage.getItem('qrixo_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // UI Modals
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  // Sync theme with DOM
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('qrixo_theme', theme);
  }, [theme]);

  // Sync hash with current page when not redirecting
  useEffect(() => {
    if (!redirectCode) {
      window.location.hash = currentPage;
      window.scrollTo(0, 0);
    }
  }, [currentPage, redirectCode]);

  // Listen to hash changes (browser back/forward or scanned links)
  useEffect(() => {
    const handleHashChange = () => {
      const code = getRedirectCode();
      setRedirectCode(code);
      if (!code) {
        const hash = window.location.hash.replace(/^#\/?/, '');
        if (hash && hash !== currentPage) {
          setCurrentPage(hash);
        }
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    window.addEventListener('popstate', handleHashChange);
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
      window.removeEventListener('popstate', handleHashChange);
    };
  }, [currentPage]);

  // Initial cloud sync & user session restore
  useEffect(() => {
    if (storageService.isCloudConnected()) {
      supabaseStorage.getCurrentUser().then((u) => {
        if (u) {
          const localPlan = storageService.getUserPlan();
          // Prioritize non-free plan if already activated locally, or use cloud profile plan
          const resolvedPlan =
            u.plan && u.plan !== 'free'
              ? u.plan
              : localPlan !== 'free'
              ? localPlan
              : u.plan || 'free';

          setUser({
            name: u.name,
            email: u.email,
            plan: resolvedPlan,
            totalLogins: u.totalLogins,
            lastSignInAt: u.lastSignInAt,
          });
          storageService.setUserPlan(resolvedPlan);

          // If local plan was upgraded, ensure cloud is in sync
          if (resolvedPlan !== 'free' && u.plan === 'free') {
            supabaseStorage.updateUserPlan(resolvedPlan).catch(() => {});
          }
        }
      });
      storageService.syncWithCloud().catch((err) => {
        console.warn('[App] Initial background sync:', err);
      });
    }
  }, []);

  // Fast path for dynamic QR code redirects
  if (redirectCode) {
    return <RedirectPage shortCode={redirectCode} />;
  }

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleNavigate = (page: string) => {
    setCurrentPage(page);
  };

  const handleCreateNewQR = () => {
    setActiveStudioConfig(null);
    setCurrentPage('studio');
  };

  const handleEditConfig = (config: QRConfig) => {
    setActiveStudioConfig(config);
    setCurrentPage('studio');
  };

  const handleEditDynamicInStudio = (link: DynamicQRLink) => {
    const redirectUrl = dynamicQRService.getRedirectUrl(link.shortCode);
    const dynamicConfig: QRConfig = {
      id: `dyn_${link.id}`,
      title: link.title,
      type: 'url',
      data: { url: redirectUrl },
      style: {
        foregroundColor: '#1A73E8',
        backgroundColor: '#FFFFFF',
        transparentBackground: false,
        dotType: 'rounded',
        cornerSquareType: 'extra-rounded',
        cornerDotType: 'dot',
        cornerSquareColor: '#1A73E8',
        cornerDotColor: '#1A73E8',
        errorCorrectionLevel: 'Q',
        margin: 16,
        size: 512,
        logoSize: 0.22,
        logoMargin: 4,
        logoBackground: true,
        frameStyle: 'bottom-banner',
        frameText: 'SCAN ME',
        frameColor: '#1A73E8',
        frameTextColor: '#FFFFFF',
      },
      createdAt: link.createdAt,
      updatedAt: new Date().toISOString(),
    };
    setActiveStudioConfig(dynamicConfig);
    setCurrentPage('studio');
  };

  const handleLogin = (name: string, email: string, plan?: 'free' | 'pro' | 'business', totalLogins?: number) => {
    const userPlan = plan || storageService.getUserPlan() || 'free';
    const newUser = { name, email, plan: userPlan, totalLogins: totalLogins || 1 };
    setUser(newUser);
    localStorage.setItem('qrixo_user', JSON.stringify(newUser));
    storageService.setUserPlan(userPlan);
    // Trigger sync after login
    storageService.syncWithCloud().catch(() => {});
  };

  const handleLogout = () => {
    supabaseStorage.signOut().catch(() => {});
    setUser(null);
    localStorage.removeItem('qrixo_user');
    storageService.setUserPlan('free');
  };

  const handleUpdateUserPlan = async (newPlan: 'free' | 'pro' | 'business') => {
    storageService.setUserPlan(newPlan);
    if (user) {
      const updated = { ...user, plan: newPlan };
      setUser(updated);
      localStorage.setItem('qrixo_user', JSON.stringify(updated));
      if (supabaseStorage.isAvailable()) {
        await supabaseStorage.updateUserPlan(newPlan);
      }
    } else {
      // User upgraded anonymously or locally - activate plan immediately under active local account
      const localAccount = {
        name: 'Studio Member',
        email: 'local@qrixo.studio',
        plan: newPlan,
        totalLogins: 1,
      };
      setUser(localAccount);
      localStorage.setItem('qrixo_user', JSON.stringify(localAccount));
      if (supabaseStorage.isAvailable()) {
        await supabaseStorage.updateUserPlan(newPlan).catch(() => {});
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-google-bg dark:bg-google-dark-bg text-google-text dark:text-google-dark-text">
      {/* Top Bar */}
      <TopBar
        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        theme={theme}
        onToggleTheme={toggleTheme}
        onNavigate={handleNavigate}
        onCreateNew={handleCreateNewQR}
        onOpenAuth={() => setIsAuthOpen(true)}
        currentUser={user}
      />

      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar */}
        <Sidebar
          currentPage={currentPage}
          onNavigate={handleNavigate}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          onCreateNew={handleCreateNewQR}
        />

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto min-h-[calc(100vh-4rem)]">
          {currentPage === 'landing' && (
            <LandingPage
              onNavigateToStudio={handleCreateNewQR}
              onNavigateToPricing={() => handleNavigate('pricing')}
              onNavigateToDynamic={() => handleNavigate('dynamic')}
              onNavigateToHelp={() => handleNavigate('help')}
            />
          )}

          {currentPage === 'studio' && (
            <StudioPage
              initialConfig={activeStudioConfig}
              onNavigateToLibrary={() => handleNavigate('library')}
            />
          )}

          {currentPage === 'library' && (
            <MyCodesPage
              onEditInStudio={handleEditConfig}
              onCreateNew={handleCreateNewQR}
            />
          )}

          {currentPage === 'dynamic' && (
            <DynamicPage
              onNavigateToAnalytics={() => handleNavigate('analytics')}
              onEditInStudio={handleEditDynamicInStudio}
            />
          )}

          {currentPage === 'analytics' && (
            <AnalyticsPage
              onNavigateToDynamic={() => handleNavigate('dynamic')}
            />
          )}

          {currentPage === 'pricing' && (
            <PricingPage
              currentUser={user}
              onOpenAuth={() => setIsAuthOpen(true)}
              onUpdatePlan={handleUpdateUserPlan}
            />
          )}

          {currentPage === 'settings' && (
            <SettingsPage theme={theme} onToggleTheme={toggleTheme} />
          )}

          {currentPage === 'help' && <HelpPage />}

          {currentPage === 'privacy' && <PrivacyPage />}

          {currentPage === 'terms' && <TermsPage />}

          {/* Footer (Rendered across all pages) */}
          <footer className="mt-16 border-t border-google-border dark:border-google-dark-border py-8 px-6 text-xs text-google-secondary dark:text-google-dark-secondary">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="font-bold text-google-text dark:text-google-dark-text">Qrixo</span>
                <span>&bull;</span>
                <span>Professional QR Suite</span>
                <span>&bull;</span>
                <span>Google Workspace-inspired Design</span>
              </div>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => handleNavigate('privacy')}
                  className="hover:underline"
                >
                  Privacy Policy
                </button>
                <button
                  onClick={() => handleNavigate('terms')}
                  className="hover:underline"
                >
                  Terms of Service
                </button>
                <button
                  onClick={() => handleNavigate('help')}
                  className="hover:underline"
                >
                  Help
                </button>
              </div>
            </div>
          </footer>
        </main>
      </div>

      {/* Auth Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        user={user}
        onLogin={handleLogin}
        onLogout={handleLogout}
      />
    </div>
  );
}

export default App;
