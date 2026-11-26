import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { UserProfile, WorkspaceSection } from '../types';

interface HeaderProps {
  viewMode: 'home' | 'workspace';
  setViewMode: (mode: 'home' | 'workspace') => void;
  setActiveSection: (section: WorkspaceSection) => void;
  userProfile: UserProfile | null;
  authLoading: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  viewMode,
  setViewMode,
  setActiveSection,
  userProfile,
  authLoading,
  onSignIn,
  onSignOut,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigateHomeAnchor = (hash: string) => {
    setViewMode('home');
    setMobileMenuOpen(false);
    setTimeout(() => {
      const el = document.getElementById(hash);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  const openWorkspaceSection = (section: WorkspaceSection) => {
    setActiveSection(section);
    setViewMode('workspace');
    setMobileMenuOpen(false);
  };

  return (
    <header className="lg:sticky lg:top-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element brand wordmark */}
        <button
          type="button"
          onClick={() => setViewMode('home')}
          className="text-lg sm:text-xl font-bold tracking-tight text-[var(--brand-primary-ink)] font-display whitespace-nowrap shrink-0 hover:opacity-85 transition-opacity focus-visible:outline-2 focus-visible:outline-[var(--brand-accent)]"
        >
          Gurukul
        </button>

        {/* Zone 2: 5 concise single-line navigation links */}
        {viewMode === 'home' ? (
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300"
          >
            <button
              type="button"
              onClick={() => navigateHomeAnchor('explore-categories')}
              className="hover:text-[var(--brand-primary-ink)] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Explore
            </button>
            <button
              type="button"
              onClick={() => navigateHomeAnchor('academic-learning')}
              className="hover:text-[var(--brand-primary-ink)] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Academics
            </button>
            <button
              type="button"
              onClick={() => navigateHomeAnchor('gurukul-learning')}
              className="hover:text-[var(--brand-primary-ink)] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Gurukul
            </button>
            <button
              type="button"
              onClick={() => navigateHomeAnchor('homeschooling')}
              className="hover:text-[var(--brand-primary-ink)] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Homeschool
            </button>
            <button
              type="button"
              onClick={() => openWorkspaceSection('ai-assistant')}
              className="hover:text-[var(--brand-primary-ink)] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              AI Tutor
            </button>
          </nav>
        ) : (
          <nav
            aria-label="Workspace navigation"
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300"
          >
            <button
              type="button"
              onClick={() => setViewMode('home')}
              className="hover:text-[var(--brand-primary-ink)] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Homepage
            </button>
            <button
              type="button"
              onClick={() => openWorkspaceSection('my-gurukul')}
              className="hover:text-[var(--brand-primary-ink)] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              My Gurukul
            </button>
            <button
              type="button"
              onClick={() => openWorkspaceSection('lms-catalog')}
              className="hover:text-[var(--brand-primary-ink)] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Courses
            </button>
            <button
              type="button"
              onClick={() => openWorkspaceSection('ai-assistant')}
              className="hover:text-[var(--brand-primary-ink)] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              AI Tutor
            </button>
            <button
              type="button"
              onClick={() => openWorkspaceSection('bharat-library')}
              className="hover:text-[var(--brand-primary-ink)] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Library
            </button>
          </nav>
        )}

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          {viewMode === 'home' ? (
            <button
              type="button"
              onClick={() => openWorkspaceSection('my-gurukul')}
              disabled={authLoading}
              className="px-4 py-2 text-sm font-medium text-white bg-[var(--brand-primary)] rounded-lg hover:bg-[var(--brand-primary-hover)] transition-colors whitespace-nowrap shrink-0"
            >
              {userProfile ? 'Open Workspace' : 'Enter Gurukul'}
            </button>
          ) : userProfile ? (
            <button
              type="button"
              onClick={onSignOut}
              className="px-4 py-2 text-sm font-medium text-slate-800 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
            >
              Sign Out
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              disabled={authLoading}
              className="px-4 py-2 text-sm font-medium text-white bg-[var(--brand-accent)] rounded-lg hover:bg-[var(--brand-accent-hover)] transition-colors whitespace-nowrap shrink-0"
            >
              Sign In
            </button>
          )}

          <button
            type="button"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden p-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-4 space-y-2">
          <button
            type="button"
            onClick={() => navigateHomeAnchor('explore-categories')}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-lg"
          >
            Explore Categories
          </button>
          <button
            type="button"
            onClick={() => navigateHomeAnchor('academic-learning')}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-lg"
          >
            Academic Learning
          </button>
          <button
            type="button"
            onClick={() => navigateHomeAnchor('gurukul-learning')}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-lg"
          >
            Hindu Gurukul Wisdom
          </button>
          <button
            type="button"
            onClick={() => navigateHomeAnchor('homeschooling')}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-lg"
          >
            Homeschooling Program
          </button>
          <button
            type="button"
            onClick={() => openWorkspaceSection('ai-assistant')}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-lg"
          >
            AI Learning Assistant
          </button>
          <button
            type="button"
            onClick={() => openWorkspaceSection('my-gurukul')}
            className="block w-full text-left px-3 py-2.5 text-sm font-semibold text-[var(--brand-primary-ink)] bg-slate-100 dark:bg-slate-900 rounded-lg"
          >
            Open Role Workspace
          </button>
        </div>
      )}
    </header>
  );
};
