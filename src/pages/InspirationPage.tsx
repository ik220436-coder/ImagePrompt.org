import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, Copy, X } from 'lucide-react';
import {
  INSPIRATION_CATEGORIES,
  INSPIRATION_EXAMPLES,
  InspirationCategory,
  InspirationExample,
} from '../data/inspirationData';

interface InspirationPageProps {
  onUseInTextToPrompt: (promptText: string) => void;
  onAnalyzeImageInStudio: (imageUrl: string) => void;
}

const EditorialArtworkCard: React.FC<{ theme: NonNullable<InspirationExample['svgTheme']>; title: string }> = ({
  theme,
  title,
}) => {
  if (theme === 'realistic') {
    return (
      <svg viewBox="0 0 400 300" className="w-full h-full object-cover" role="img" aria-label={title}>
        <defs>
          <linearGradient id="esp-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1E1B24" />
            <stop offset="100%" stopColor="#3B2F2F" />
          </linearGradient>
          <linearGradient id="sun-shaft" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#FDE68A" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width="400" height="300" fill="url(#esp-bg)" />
        <polygon points="0,0 190,0 320,300 90,300" fill="url(#sun-shaft)" />
        <rect x="0" y="212" width="400" height="88" fill="#E6E1DA" />
        <ellipse cx="200" cy="222" rx="68" ry="16" fill="#C4BBB0" />
        <path d="M162 152 h76 v44 c0 22 -16 32 -38 32 s-38 -10 -38 -32 z" fill="#F8F7F4" />
        <path d="M238 164 h14 c10 0 14 7 14 15 s-6 15 -14 15 h-14" fill="none" stroke="#F8F7F4" strokeWidth="7" />
        <ellipse cx="200" cy="152" rx="38" ry="9" fill="#4A2B18" />
        <path d="M188 134 c-8 -16 8 -22 0 -38 M208 132 c-8 -18 10 -24 2 -42" stroke="#FFFBEB" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.55" />
      </svg>
    );
  }

  if (theme === 'nature') {
    return (
      <svg viewBox="0 0 400 300" className="w-full h-full object-cover" role="img" aria-label={title}>
        <defs>
          <linearGradient id="pat-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1B2A41" />
            <stop offset="60%" stopColor="#5C7A99" />
            <stop offset="100%" stopColor="#D6E4EC" />
          </linearGradient>
        </defs>
        <rect width="400" height="300" fill="url(#pat-sky)" />
        <polygon points="0,190 88,88 168,170 250,62 342,158 400,118 400,205 0,205" fill="#2A3B4C" />
        <polygon points="250,62 276,105 245,98 228,118" fill="#F1F5F9" opacity="0.85" />
        <polygon points="88,88 108,118 85,112 72,126" fill="#F1F5F9" opacity="0.75" />
        <rect x="0" y="196" width="400" height="104" fill="#20252C" />
        <path d="M160 196 C140 230 190 255 120 300 L175 300 C225 258 190 230 205 196 Z" fill="#38BDF8" opacity="0.72" />
        <path d="M235 196 C265 232 230 264 295 300 L330 300 C272 260 296 232 265 196 Z" fill="#67E8F9" opacity="0.52" />
      </svg>
    );
  }

  if (theme === 'digital-art') {
    return (
      <svg viewBox="0 0 400 300" className="w-full h-full object-cover" role="img" aria-label={title}>
        <defs>
          <linearGradient id="kin-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#12101C" />
            <stop offset="100%" stopColor="#261D3D" />
          </linearGradient>
          <linearGradient id="glass-ribbon" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#C4B5FD" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#7C3AED" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#312E81" stopOpacity="0.9" />
          </linearGradient>
        </defs>
        <rect width="400" height="300" fill="url(#kin-bg)" />
        <ellipse cx="200" cy="246" rx="115" ry="18" fill="#8B5CF6" opacity="0.18" />
        <path d="M90 190 C120 75 280 75 310 190 C265 225 135 225 90 190 Z" fill="url(#glass-ribbon)" stroke="#DDD6FE" strokeOpacity="0.5" strokeWidth="1.5" />
        <path d="M130 92 C210 45 270 140 245 220 C175 215 110 155 130 92 Z" fill="#A78BFA" fillOpacity="0.32" stroke="#EDE9FE" strokeOpacity="0.55" strokeWidth="1.5" />
        <circle cx="200" cy="148" r="34" fill="none" stroke="#F5F3FF" strokeOpacity="0.45" strokeWidth="1.5" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 400 300" className="w-full h-full object-cover" role="img" aria-label={title}>
      <rect width="400" height="300" fill="#F4F2EC" />
      <line x1="40" y1="0" x2="40" y2="300" stroke="#DDD8CE" strokeWidth="1" />
      <line x1="160" y1="0" x2="160" y2="300" stroke="#DDD8CE" strokeWidth="1" />
      <line x1="280" y1="0" x2="280" y2="300" stroke="#DDD8CE" strokeWidth="1" />
      <circle cx="170" cy="150" r="82" fill="#6D28D9" fillOpacity="0.88" />
      <circle cx="238" cy="150" r="82" fill="#18181B" fillOpacity="0.84" />
      <rect x="40" y="32" width="76" height="10" fill="#18181B" />
      <rect x="40" y="50" width="46" height="6" fill="#6D28D9" />
      <rect x="280" y="246" width="84" height="8" fill="#18181B" />
      <rect x="280" y="260" width="54" height="5" fill="#71717A" />
    </svg>
  );
};

export const InspirationPage: React.FC<InspirationPageProps> = ({
  onUseInTextToPrompt,
  onAnalyzeImageInStudio,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | InspirationCategory>('All');
  const [activeExample, setActiveExample] = useState<InspirationExample | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (!activeExample) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveExample(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeExample]);

  const filtered = useMemo(() => {
    if (selectedCategory === 'All') return INSPIRATION_EXAMPLES;
    return INSPIRATION_EXAMPLES.filter((e) => e.category === selectedCategory);
  }, [selectedCategory]);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2 max-w-2xl">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111118] dark:text-white">
          Prompt Inspiration Gallery
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
          Explore curated examples across 10 visual disciplines. Click any artwork to inspect its full prompt structure, copy it, or open it directly in the studio.
        </p>
      </div>

      {/* Category Filter Buttons */}
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter inspiration by category">
        {(['All', ...INSPIRATION_CATEGORIES] as const).map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`h-9 px-3.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'border-violet-600 bg-violet-700 text-white dark:bg-violet-600'
                  : 'border-slate-200 dark:border-[#252536] bg-white dark:bg-[#12121B] text-slate-700 dark:text-slate-300 hover:border-violet-400'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Gallery Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((example) => (
          <article
            key={example.id}
            onClick={() => setActiveExample(example)}
            className="group rounded-xl border border-slate-200 dark:border-[#252536] bg-white dark:bg-[#12121B] overflow-hidden hover:border-violet-500 transition-colors cursor-pointer flex flex-col"
          >
            <div className="aspect-[4/3] w-full overflow-hidden bg-[#101018]">
              {example.imageUrl ? (
                <img
                  src={example.imageUrl}
                  alt={example.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              ) : example.svgTheme ? (
                <div className="w-full h-full group-hover:scale-105 transition-transform duration-300">
                  <EditorialArtworkCard theme={example.svgTheme} title={example.title} />
                </div>
              ) : null}
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between gap-4">
              <div className="space-y-1.5">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {example.category} · {example.modelFormat} · {example.aspectRatio}
                </p>
                <h2 className="font-display text-base font-semibold text-[#111118] dark:text-white">
                  {example.title}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 line-clamp-3 leading-relaxed">
                  {example.prompt}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-[#1E1E2C] flex items-center justify-between text-xs">
                <span className="font-semibold text-violet-700 dark:text-violet-400 group-hover:underline">
                  View Full Prompt
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleCopy(example.id, example.prompt);
                  }}
                  className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:text-violet-700 dark:hover:text-violet-400 cursor-pointer"
                >
                  {copiedId === example.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedId === example.id ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Prompt Detail Modal */}
      {activeExample && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeExample.title}
          onClick={() => setActiveExample(null)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-xl border border-slate-200 dark:border-[#2A2A3D] bg-white dark:bg-[#12121B] shadow-2xl"
          >
            <div className="px-6 py-4 border-b border-slate-200 dark:border-[#232334] flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {activeExample.category} · {activeExample.modelFormat} · {activeExample.mode}
                </p>
                <h3 className="font-display text-lg font-bold text-[#111118] dark:text-white">
                  {activeExample.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveExample(null)}
                aria-label="Close prompt preview"
                className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-[#2A2A3D] text-slate-600 dark:text-slate-300 hover:border-violet-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="aspect-[16/10] w-full rounded-lg overflow-hidden bg-[#0D0D14]">
                {activeExample.imageUrl ? (
                  <img
                    src={activeExample.imageUrl}
                    alt={activeExample.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : activeExample.svgTheme ? (
                  <EditorialArtworkCard theme={activeExample.svgTheme} title={activeExample.title} />
                ) : null}
              </div>

              <div className="space-y-2">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Complete Prompt
                </span>
                <pre
                  className={`p-4 rounded-lg border border-slate-200 dark:border-[#252536] bg-[#FAFAFC] dark:bg-[#0D0D14] text-sm text-[#111118] dark:text-slate-100 whitespace-pre-wrap leading-relaxed ${
                    activeExample.modelFormat === 'json' ? 'font-mono text-xs' : 'font-sans'
                  }`}
                >
                  {activeExample.prompt}
                </pre>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Negative Prompt
                </span>
                <p className="text-xs font-mono text-slate-600 dark:text-slate-400 p-3 rounded-lg bg-[#FAFAFC] dark:bg-[#0D0D14] border border-slate-200/80 dark:border-[#232334]">
                  {activeExample.negativePrompt}
                </p>
              </div>

              <div className="text-xs text-slate-600 dark:text-slate-400">
                <span className="font-semibold text-[#111118] dark:text-white">Key visual cues: </span>
                {activeExample.highlights.join(' · ')}
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-[#232334] flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleCopy(activeExample.id, activeExample.prompt)}
                  className="inline-flex items-center gap-1.5 h-10 px-4 text-xs font-semibold rounded-lg bg-violet-700 hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-500 text-white cursor-pointer"
                >
                  {copiedId === activeExample.id ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copiedId === activeExample.id ? 'Copied Prompt' : 'Copy Prompt'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onUseInTextToPrompt(activeExample.prompt);
                    setActiveExample(null);
                  }}
                  className="inline-flex items-center gap-1.5 h-10 px-4 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#2A2A3D] text-[#111118] dark:text-white hover:border-violet-500 cursor-pointer"
                >
                  Customize in Text to Prompt
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                {activeExample.imageUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      onAnalyzeImageInStudio(activeExample.imageUrl!);
                      setActiveExample(null);
                    }}
                    className="inline-flex items-center gap-1.5 h-10 px-4 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#2A2A3D] text-violet-700 dark:text-violet-400 hover:border-violet-500 cursor-pointer"
                  >
                    Re-Analyze Image Live
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
