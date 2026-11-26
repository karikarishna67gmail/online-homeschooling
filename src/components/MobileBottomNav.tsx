import React, { useState } from 'react';
import {
  Home,
  BookOpen,
  Bot,
  LayoutDashboard,
  Menu,
  X,
  Briefcase,
  Trophy,
  Flame,
  Compass,
  Cpu,
  Target,
  Sprout,
  Library,
  Shield,
  LogIn,
  LogOut,
} from 'lucide-react';
import type {
  ColorPaletteId,
  ThemeMode,
  UserProfile,
  WorkspaceSection,
} from '../types';
import { ThemeSwitcher } from './ThemeSwitcher';

interface MobileBottomNavProps {
  viewMode: 'home' | 'workspace';
  activeSection: WorkspaceSection;
  setViewMode: (mode: 'home' | 'workspace') => void;
  setActiveSection: (section: WorkspaceSection) => void;
  userProfile: UserProfile | null;
  isAdmin: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  themeMode: ThemeMode;
  colorPalette: ColorPaletteId;
  onChangeThemeMode: (mode: ThemeMode) => void;
  onChangePalette: (palette: ColorPaletteId) => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  viewMode,
  activeSection,
  setViewMode,
  setActiveSection,
  userProfile,
  isAdmin,
  onSignIn,
  onSignOut,
  themeMode,
  colorPalette,
  onChangeThemeMode,
  onChangePalette,
}) => {
  const [sheetOpen, setSheetOpen] = useState(false);

  const openWorkspace = (section: WorkspaceSection) => {
    setActiveSection(section);
    setViewMode('workspace');
    setSheetOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateHomeAnchor = (hash?: string) => {
    setViewMode('home');
    setSheetOpen(false);
    if (hash) {
      setTimeout(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const academyLinks: {
    id: WorkspaceSection;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'my-gurukul', label: 'My Gurukul', icon: LayoutDashboard },
    { id: 'lms-catalog', label: 'Courses & LMS', icon: BookOpen },
    { id: 'ai-assistant', label: 'AI Tutor', icon: Bot },
    { id: 'my-homeschool', label: 'My Homeschool', icon: Home },
    { id: 'my-business-lab', label: 'Business Lab', icon: Briefcase },
    { id: 'my-sports-academy', label: 'Sports Academy', icon: Trophy },
    { id: 'my-sanskrit-shastra', label: 'Sanskrit & Shastra', icon: Flame },
    { id: 'my-skill-academy', label: 'Skill Academy', icon: Compass },
    { id: 'my-innovation-lab', label: 'Innovation Lab', icon: Cpu },
    { id: 'my-career-path', label: 'Career Path', icon: Target },
    { id: 'my-life-academy', label: 'Life Academy', icon: Sprout },
    { id: 'bharat-library', label: 'Knowledge Library', icon: Library },
    ...(isAdmin ? [{ id: 'admin-panel' as const, label: 'Admin Panel', icon: Shield }] : []),
  ];

  return (
    <>
      {/* Fixed Thumb-Zone Bottom Navigation Bar (Mobile & Tablet) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 transition-colors"
      >
        <div className="grid grid-cols-5 items-center h-14 px-1">
          <button
            type="button"
            onClick={() => navigateHomeAnchor()}
            className={`min-h-[44px] flex flex-col items-center justify-center transition-colors ${
              viewMode === 'home'
                ? 'text-[var(--brand-primary-ink)] font-semibold'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Home className="w-5 h-5" />
            <span className="text-[11px] leading-none mt-1">Home</span>
          </button>

          <button
            type="button"
            onClick={() => openWorkspace('lms-catalog')}
            className={`min-h-[44px] flex flex-col items-center justify-center transition-colors ${
              viewMode === 'workspace' && activeSection === 'lms-catalog'
                ? 'text-[var(--brand-primary-ink)] font-semibold'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <BookOpen className="w-5 h-5" />
            <span className="text-[11px] leading-none mt-1">Courses</span>
          </button>

          <button
            type="button"
            onClick={() => openWorkspace('ai-assistant')}
            className={`min-h-[44px] flex flex-col items-center justify-center transition-colors ${
              viewMode === 'workspace' && activeSection === 'ai-assistant'
                ? 'text-[var(--brand-accent-ink)] font-semibold'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Bot className="w-5 h-5" />
            <span className="text-[11px] leading-none mt-1">AI Tutor</span>
          </button>

          <button
            type="button"
            onClick={() => openWorkspace('my-gurukul')}
            className={`min-h-[44px] flex flex-col items-center justify-center transition-colors ${
              viewMode === 'workspace' && activeSection === 'my-gurukul'
                ? 'text-[var(--brand-primary-ink)] font-semibold'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span className="text-[11px] leading-none mt-1">Workspace</span>
          </button>

          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            aria-expanded={sheetOpen}
            aria-label="Open all navigation sections and themes"
            className={`min-h-[44px] flex flex-col items-center justify-center transition-colors ${
              sheetOpen
                ? 'text-[var(--brand-primary-ink)] font-semibold'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Menu className="w-5 h-5" />
            <span className="text-[11px] leading-none mt-1">More</span>
          </button>
        </div>
      </nav>

      {/* Slide-Up Mobile Navigation & Theme Sheet */}
      {sheetOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation and themes"
          onClick={() => setSheetOpen(false)}
        >
          <div
            className="w-full bg-white dark:bg-slate-950 rounded-t-3xl max-h-[85vh] flex flex-col overflow-hidden border-t border-slate-200 dark:border-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drag Handle & Sheet Header */}
            <div className="pt-3 pb-3 px-5 border-b border-slate-200 dark:border-slate-800">
              <div className="w-10 h-1.5 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mb-3" />
              <div className="flex items-center justify-between">
                <span className="text-base font-semibold text-[var(--brand-primary-ink)] font-display">
                  Explore & Customize Theme
                </span>
                <button
                  type="button"
                  onClick={() => setSheetOpen(false)}
                  aria-label="Close mobile menu"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              <ThemeSwitcher
                themeMode={themeMode}
                colorPalette={colorPalette}
                onChangeThemeMode={onChangeThemeMode}
                onChangePalette={onChangePalette}
                variant="inline"
                hideDisplayMode
              />

              <div>
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2.5">
                  Homepage Sections
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { label: 'Categories & Index', hash: 'explore-categories' },
                    { label: 'Academic Tracks', hash: 'academic-learning' },
                    { label: 'Gurukul Wisdom', hash: 'gurukul-learning' },
                    { label: 'Homeschooling', hash: 'homeschooling' },
                  ].map((item) => (
                    <button
                      key={item.hash}
                      type="button"
                      onClick={() => navigateHomeAnchor(item.hash)}
                      className="min-h-[44px] px-3.5 py-2.5 text-left text-xs font-medium text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hover:border-[var(--brand-primary)]"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2.5">
                  Learning Academies & Tools
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {academyLinks.map((item) => {
                    const Icon = item.icon;
                    const isSelected =
                      viewMode === 'workspace' && activeSection === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => openWorkspace(item.id)}
                        className={`min-h-[44px] px-3.5 py-2.5 text-left text-xs font-medium rounded-xl border flex items-center gap-2 transition-colors ${
                          isSelected
                            ? 'bg-[var(--brand-primary)] text-white border-[var(--brand-primary)]'
                            : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Pinned Account Action */}
            <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
              {userProfile ? (
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                      {userProfile.displayName}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {userProfile.email}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSheetOpen(false);
                      onSignOut();
                    }}
                    className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl shrink-0"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setSheetOpen(false);
                    onSignIn();
                  }}
                  className="w-full h-12 rounded-xl bg-[var(--brand-accent)] hover:bg-[var(--brand-accent-hover)] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
                >
                  <LogIn className="w-4 h-4" />
                  Sign In with Google
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
