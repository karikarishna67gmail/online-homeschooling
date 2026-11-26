import React, { useState } from 'react';
import { Sun, Moon, Palette, Check, X } from 'lucide-react';
import {
  COLOR_PALETTES,
  type ColorPaletteId,
  type ThemeMode,
} from '../types';

interface ThemeSwitcherProps {
  themeMode: ThemeMode;
  colorPalette: ColorPaletteId;
  onChangeThemeMode: (mode: ThemeMode) => void;
  onChangePalette: (palette: ColorPaletteId) => void;
  variant?: 'inline' | 'floating';
  hideDisplayMode?: boolean;
}

export const ThemeSwitcher: React.FC<ThemeSwitcherProps> = ({
  themeMode,
  colorPalette,
  onChangeThemeMode,
  onChangePalette,
  variant = 'inline',
  hideDisplayMode = false,
}) => {
  const [open, setOpen] = useState(false);

  const controls = (
    <div className="space-y-3">
      {/* Light / Dark Mode Switch */}
      {!hideDisplayMode && (
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Display Mode
          </span>
          <div className="inline-flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => onChangeThemeMode('light')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                themeMode === 'light'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              Light
            </button>
            <button
              type="button"
              onClick={() => onChangeThemeMode('dark')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                themeMode === 'dark'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              Dark
            </button>
          </div>
        </div>
      )}

      {/* 6 Curated Color Palettes */}
      <div>
        <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
          Color Theme (6 Palettes)
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {COLOR_PALETTES.map((pal) => {
            const active = pal.id === colorPalette;
            return (
              <button
                key={pal.id}
                type="button"
                onClick={() => onChangePalette(pal.id)}
                className={`flex items-center gap-2 px-2.5 py-2 text-left text-xs rounded-lg border transition-colors ${
                  active
                    ? 'border-[var(--brand-primary)] bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-semibold'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-500'
                }`}
              >
                <span className="flex items-center shrink-0">
                  <span
                    className="w-3.5 h-3.5 rounded-l-full border border-black/10"
                    style={{ backgroundColor: pal.primarySwatch }}
                  />
                  <span
                    className="w-3.5 h-3.5 rounded-r-full border border-black/10"
                    style={{ backgroundColor: pal.accentSwatch }}
                  />
                </span>
                <span className="truncate flex-1">{pal.name.split('&')[0].trim()}</span>
                {active && <Check className="w-3.5 h-3.5 shrink-0 text-[var(--brand-accent-ink)]" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  if (variant === 'floating') {
    return (
      <div className="hidden lg:block fixed bottom-6 right-6 z-40">
        {open && (
          <div className="mb-3 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-4 shadow-lg">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-200 dark:border-slate-800">
              <span className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Palette className="w-4 h-4 text-[var(--brand-accent-ink)]" />
                Theme & Color Studio
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close theme switcher"
                className="p-1 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {controls}
          </div>
        )}

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] rounded-xl shadow-md transition-colors"
        >
          <Palette className="w-4 h-4" />
          <span>Themes</span>
        </button>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
      {controls}
    </div>
  );
};
