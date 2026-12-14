import React, { useState } from 'react';
import { Globe, Menu, Moon, Sun, X } from 'lucide-react';
import { PageId, PROMPT_LANGUAGES, PromptLanguage } from '../types';

interface NavbarProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  language: PromptLanguage;
  onLanguageChange: (lang: PromptLanguage) => void;
}

const NAV_ITEMS: { id: PageId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'image-to-prompt', label: 'Tools' },
  { id: 'inspiration', label: 'Inspiration' },
  { id: 'tutorials', label: 'Tutorials' },
  { id: 'free-features', label: 'Free Features' },
  { id: 'feedback', label: 'Feedback' },
];

export const Navbar: React.FC<NavbarProps> = ({
  currentPage,
  onNavigate,
  theme,
  onToggleTheme,
  language,
  onLanguageChange,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (e: React.MouseEvent, page: PageId) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(page);
  };

  const isToolsActive = currentPage === 'image-to-prompt' || currentPage === 'text-to-prompt';

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-[#232334] bg-[#FAFAFC]/92 dark:bg-[#0A0A10]/92 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Brand wordmark (single line, exact spelling) */}
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, 'home')}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 rounded-md"
        >
          <span className="w-8 h-8 rounded-lg bg-violet-700 dark:bg-violet-600 flex items-center justify-center text-white shrink-0 transition-transform duration-150 group-hover:scale-105">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="4" stroke="currentColor" strokeWidth="2" />
              <circle cx="9.5" cy="9.5" r="2" fill="currentColor" />
              <path d="M5 17L10.5 12L14 15.5L16.5 13L19 16.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-[#111118] dark:text-white">
            ImagePrompt.org
          </span>
        </a>

        {/* Zone 2: Primary navigation links */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-6">
          {NAV_ITEMS.map((item) => {
            const active = item.id === 'image-to-prompt' ? isToolsActive : currentPage === item.id;
            return (
              <a
                key={item.id}
                href={item.id === 'home' ? '/' : `/${item.id}`}
                onClick={(e) => handleLinkClick(e, item.id)}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 rounded ${
                  active
                    ? 'text-violet-700 dark:text-violet-400'
                    : 'text-slate-600 dark:text-slate-300 hover:text-[#111118] dark:hover:text-white'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute left-0 right-0 -bottom-[19px] h-[2px] bg-violet-700 dark:bg-violet-400" />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Language selector, Theme switch, and Primary Action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="hidden sm:flex items-center relative">
            <Globe className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute left-2.5 pointer-events-none" />
            <label htmlFor="nav-language-select" className="sr-only">
              Prompt Output Language
            </label>
            <select
              id="nav-language-select"
              value={language}
              onChange={(e) => onLanguageChange(e.target.value as PromptLanguage)}
              className="h-9 pl-8 pr-7 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#2A2A3D] bg-white dark:bg-[#12121B] text-slate-700 dark:text-slate-200 hover:border-violet-400 dark:hover:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-600 cursor-pointer transition-colors"
            >
              {PROMPT_LANGUAGES.map((lang) => (
                <option key={lang.id} value={lang.id}>
                  {lang.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-[#2A2A3D] bg-white dark:bg-[#12121B] text-slate-700 dark:text-slate-200 hover:border-violet-400 dark:hover:border-violet-500 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 cursor-pointer shrink-0"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('image-to-prompt')}
            className="hidden sm:inline-flex items-center justify-center h-9 px-4 text-xs font-semibold rounded-lg bg-violet-700 hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-500 text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0A0A10] cursor-pointer"
          >
            Try It Now
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden h-10 w-10 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-[#2A2A3D] bg-white dark:bg-[#12121B] text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 dark:border-[#232334] bg-white dark:bg-[#101018] px-4 py-4 space-y-3">
          <div className="grid grid-cols-2 gap-2">
            {NAV_ITEMS.map((item) => {
              const active = item.id === 'image-to-prompt' ? isToolsActive : currentPage === item.id;
              return (
                <a
                  key={item.id}
                  href={item.id === 'home' ? '/' : `/${item.id}`}
                  onClick={(e) => handleLinkClick(e, item.id)}
                  className={`px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? 'bg-violet-50 dark:bg-violet-950/50 text-violet-700 dark:text-violet-300'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1A1A28]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <a
              href="/text-to-prompt"
              onClick={(e) => handleLinkClick(e, 'text-to-prompt')}
              className={`px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                currentPage === 'text-to-prompt'
                  ? 'bg-violet-50 dark:bg-violet-950/50 text-violet-700 dark:text-violet-300'
                  : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1A1A28]'
              }`}
            >
              Text to Prompt
            </a>
          </div>

          <div className="pt-2 border-t border-slate-200 dark:border-[#232334] flex items-center gap-3">
            <label htmlFor="mobile-language-select" className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Language
            </label>
            <select
              id="mobile-language-select"
              value={language}
              onChange={(e) => onLanguageChange(e.target.value as PromptLanguage)}
              className="flex-1 h-10 px-3 text-sm rounded-lg border border-slate-200 dark:border-[#2A2A3D] bg-[#FAFAFC] dark:bg-[#141420] text-slate-800 dark:text-slate-100"
            >
              {PROMPT_LANGUAGES.map((lang) => (
                <option key={lang.id} value={lang.id}>
                  {lang.label} ({lang.native})
                </option>
              ))}
            </select>
          </div>
        </div>
      )}
    </header>
  );
};
