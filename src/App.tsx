import { useCallback, useEffect, useState } from 'react';
import { AuthModal } from './components/AuthModal';
import { Layout } from './components/Layout';
import { SITE_CONFIG } from './config/siteConfig';
import { AuthProvider } from './context/AuthContext';
import { AboutPage } from './pages/AboutPage';
import { ActivitiesPage } from './pages/ActivitiesPage';
import { CheckInPage } from './pages/CheckInPage';
import { HomePage } from './pages/HomePage';
import { JournalPage } from './pages/JournalPage';
import type { RoutePath } from './types';

const VALID_PATHS: RoutePath[] = [
  '/',
  '/check-in',
  '/journal',
  '/activities',
  '/about',
];

const PAGE_TITLES: Record<RoutePath, string> = {
  '/': `${SITE_CONFIG.title} — ${SITE_CONFIG.tagline}`,
  '/check-in': `Mental Health Check-In — ${SITE_CONFIG.title}`,
  '/journal': `Digital Journal — Exit Pass — ${SITE_CONFIG.title}`,
  '/activities': `Activities & Self-Care — ${SITE_CONFIG.title}`,
  '/about': `About Us — ${SITE_CONFIG.title}`,
};

function getInitialPath(): RoutePath {
  const pathname = window.location.pathname as RoutePath;
  return VALID_PATHS.includes(pathname) ? pathname : '/';
}

export default function App() {
  const [currentPath, setCurrentPath] = useState<RoutePath>(getInitialPath);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(getInitialPath());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    document.title = PAGE_TITLES[currentPath];
  }, [currentPath]);

  const navigate = useCallback((path: RoutePath) => {
    if (path !== window.location.pathname) {
      window.history.pushState({}, '', path);
    }
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <AuthProvider>
      <Layout currentPath={currentPath} onNavigate={navigate}>
        {currentPath === '/' && <HomePage onNavigate={navigate} />}
        {currentPath === '/check-in' && <CheckInPage />}
        {currentPath === '/journal' && <JournalPage />}
        {currentPath === '/activities' && <ActivitiesPage />}
        {currentPath === '/about' && <AboutPage />}
      </Layout>
      <AuthModal />
    </AuthProvider>
  );
}
