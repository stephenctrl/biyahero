import React, { useState } from 'react';
import { SITE_CONFIG } from '../config/siteConfig';
import { useAuth } from '../context/AuthContext';
import type { RoutePath } from '../types';

interface LayoutProps {
  currentPath: RoutePath;
  onNavigate: (path: RoutePath) => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { path: RoutePath; label: string }[] = [
  { path: '/', label: 'Home' },
  { path: '/check-in', label: 'Mental Health Check-In' },
  { path: '/journal', label: 'Digital Journal' },
  { path: '/activities', label: 'Activities & Self-Care' },
  { path: '/about', label: 'About Us' },
];

export function Layout({ currentPath, onNavigate, children }: LayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, openAuthModal, signOut } = useAuth();

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    path: RoutePath
  ) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    onNavigate(path);
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      {/* Global Sticky Navigation */}
      <header className="sticky top-0 z-30 bg-surface-card border-b border-outline-subtle">
        <div className="max-w-6xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between gap-6">
          <a
            href="/"
            onClick={(e) => handleLinkClick(e, '/')}
            className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-lg bg-primary text-on-primary shadow-xs hover:bg-secondary transition-colors duration-state-change shrink-0 whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <span
              className="material-symbols-outlined text-sky-blue text-[20px]"
              aria-hidden="true"
            >
              departure_board
            </span>
            <span className="font-headline text-title-md md:text-title-lg text-on-primary whitespace-nowrap">
              {SITE_CONFIG.title}
            </span>
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-5"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = currentPath === item.path;
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => handleLinkClick(e, item.path)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`py-2 border-b-2 font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary rounded-sm ${
                    isActive
                      ? 'border-secondary text-secondary'
                      : 'border-transparent text-on-surface hover:text-secondary'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="hidden md:flex items-center gap-2 shrink-0">
            {user ? (
              <>
                <span className="font-mono text-mono-sm text-primary bg-sky-blue px-3 py-1 rounded-full">
                  @{user.username}
                </span>
                <button
                  type="button"
                  onClick={signOut}
                  className="px-3.5 py-1.5 rounded-full border border-outline-subtle bg-surface text-on-surface font-label text-label-sm whitespace-nowrap hover:bg-sky-blue transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-outline-subtle bg-surface text-on-surface font-label text-label-sm whitespace-nowrap hover:bg-sky-blue transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
              >
                <span
                  className="material-symbols-outlined text-[16px] text-secondary"
                  aria-hidden="true"
                >
                  person
                </span>
                <span>Guest • Sign In</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-full border border-outline-subtle bg-surface text-on-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
          >
            <span
              className="material-symbols-outlined text-[22px]"
              aria-hidden="true"
            >
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden border-t border-outline-subtle bg-surface-card px-4 py-4 flex flex-col gap-2"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = currentPath === item.path;
              return (
                <a
                  key={item.path}
                  href={item.path}
                  onClick={(e) => handleLinkClick(e, item.path)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`px-4 py-2 rounded-md font-label text-label-lg transition-colors duration-state-change ${
                    isActive
                      ? 'bg-sky-blue text-on-sky-blue'
                      : 'text-on-surface hover:bg-surface'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}

            <div className="pt-2 mt-1 border-t border-outline-subtle flex items-center justify-between gap-2">
              {user ? (
                <>
                  <span className="font-mono text-mono-sm text-primary">
                    Signed in as @{user.username}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      signOut();
                      setMobileMenuOpen(false);
                    }}
                    className="px-4 py-1.5 rounded-full border border-outline-subtle bg-surface text-on-surface font-label text-label-sm"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <span className="font-mono text-mono-sm text-secondary">
                    Guest Mode
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      openAuthModal('login');
                    }}
                    className="px-4 py-1.5 rounded-full bg-primary text-on-primary font-label text-label-sm"
                  >
                    Sign In
                  </button>
                </>
              )}
            </div>
          </nav>
        )}
      </header>

      <main className="flex-1 flex flex-col">{children}</main>

      {/* Shared Footer */}
      <footer className="border-t border-outline-subtle bg-surface-card py-6">
        <div className="max-w-6xl mx-auto px-4 md:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <span className="font-headline text-title-md text-on-surface whitespace-nowrap shrink-0">
              {SITE_CONFIG.title}
            </span>
            <span className="font-body text-body-md text-secondary">
              • {SITE_CONFIG.footerSummary}
            </span>
          </div>
          <span className="font-mono text-mono-sm text-secondary whitespace-nowrap shrink-0">
            {SITE_CONFIG.footerBadge}
          </span>
        </div>
      </footer>
    </div>
  );
}
