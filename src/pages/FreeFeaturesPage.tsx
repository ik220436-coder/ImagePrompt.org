import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { GENERATION_MODES, MODEL_FORMATS, PageId, PROMPT_LANGUAGES, StudioSubTab } from '../types';

interface FreeFeaturesPageProps {
  onNavigate: (page: PageId, subTab?: StudioSubTab) => void;
}

const FREE_GUARANTEES = [
  {
    title: 'Zero Subscriptions or Plans',
    detail: 'There are no Pro tiers, hidden memberships, credit packs, or paywalls anywhere on ImagePrompt.org.',
  },
  {
    title: 'Every Tool Unlocked Immediately',
    detail: 'Image to Prompt, Text to Prompt, Batch Processing, 17-Point Analysis, AI Customization, Comparison, and History are open to every visitor.',
  },
  {
    title: 'Google AI Studio Free Tier Only',
    detail: 'All AI analysis runs exclusively on an eligible Gemini Free Tier model on our server. If free-tier quota is temporarily reached, the site informs you transparently without ever charging you.',
  },
  {
    title: 'Private Browser History',
    detail: 'Your prompt history and thumbnails stay in your own browser’s IndexedDB storage—under your control to view, copy, export, or delete at any time.',
  },
];

export const FreeFeaturesPage: React.FC<FreeFeaturesPageProps> = ({ onNavigate }) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-14">
      {/* Header */}
      <div className="max-w-3xl space-y-4">
        <p className="text-xs font-semibold text-violet-700 dark:text-violet-400">
          ImagePrompt.org · 100% Free Forever
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111118] dark:text-white text-balance">
          Every feature is completely free for every visitor
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
          ImagePrompt.org is built as an open-access creative utility. You will never see upgrade prompts, credit counters, or locked modes.
        </p>
        <div className="pt-1">
          <button
            type="button"
            onClick={() => onNavigate('image-to-prompt', 'single')}
            className="inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-violet-700 hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-500 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Open Free Prompt Studio
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 4 Core Guarantees */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {FREE_GUARANTEES.map((g, idx) => (
          <div
            key={g.title}
            className="rounded-xl border border-slate-200 dark:border-[#252536] bg-white dark:bg-[#12121B] p-6 space-y-2"
          >
            <h2 className="font-display text-lg font-semibold text-[#111118] dark:text-white">
              <span className="text-violet-700 dark:text-violet-400 mr-2">0{idx + 1}.</span>
              {g.title}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {g.detail}
            </p>
          </div>
        ))}
      </div>

      {/* Complete Feature Matrix */}
      <section className="rounded-xl border border-slate-200 dark:border-[#252536] bg-white dark:bg-[#12121B] overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200 dark:border-[#232334]">
          <h2 className="font-display text-xl font-bold text-[#111118] dark:text-white">
            Included Free Capabilities
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Concrete overview of everything available right now at $0.
          </p>
        </div>

        <div className="divide-y divide-slate-200/80 dark:divide-[#232334]">
          <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-4">
              <h3 className="font-display text-base font-semibold text-[#111118] dark:text-white">
                10 AI Generation Modes
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Powered by Gemini multimodal visual analysis
              </p>
            </div>
            <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {GENERATION_MODES.map((m) => (
                <div key={m.id} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                  <Check className="w-4 h-4 text-violet-700 dark:text-violet-400 mt-0.5 shrink-0" />
                  <span>{m.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-4">
              <h3 className="font-display text-base font-semibold text-[#111118] dark:text-white">
                7 Prompt Format Options
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Syntax tailored for leading workflows
              </p>
            </div>
            <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {MODEL_FORMATS.map((f) => (
                <div key={f.id} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                  <Check className="w-4 h-4 text-violet-700 dark:text-violet-400 mt-0.5 shrink-0" />
                  <span>
                    <strong className="font-medium text-[#111118] dark:text-white">{f.label}:</strong>{' '}
                    <span className="text-slate-500 dark:text-slate-400">{f.hint}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-4">
              <h3 className="font-display text-base font-semibold text-[#111118] dark:text-white">
                10 Output Languages
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Native multilingual prompts & analysis
              </p>
            </div>
            <div className="md:col-span-8 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {PROMPT_LANGUAGES.map((l) => `${l.label} (${l.native})`).join(' · ')}
            </div>
          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-4">
              <h3 className="font-display text-base font-semibold text-[#111118] dark:text-white">
                Studio Utilities
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                End-to-end prompt workflow tools
              </p>
            </div>
            <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-slate-700 dark:text-slate-300">
              {[
                'Drag-and-drop, file picker, Ctrl+V paste & URL fetch',
                '17-point grounded visual attribute breakdown',
                'AI prompt editing: Shorter, Detailed, Style, Lighting, Camera & Composition',
                'Batch multi-image queue with per-image export',
                'Interactive Before/After slider, side-by-side & zoom comparison',
                'One-click Copy, TXT download & JSON schema download',
              ].map((feat) => (
                <div key={feat} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-violet-700 dark:text-violet-400 mt-0.5 shrink-0" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Server-side Free Tier Architecture Note */}
      <section className="rounded-xl border border-slate-200 dark:border-[#252536] bg-[#FAFAFC] dark:bg-[#101018] p-6 space-y-3">
        <h2 className="font-display text-lg font-semibold text-[#111118] dark:text-white">
          API Architecture & Free Tier Transparency
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-4xl">
          ImagePrompt.org connects exclusively to the Google AI Studio Gemini API Free Tier through secure server-side routes. The Gemini API key is stored only in the server environment (<code className="font-mono text-xs text-violet-700 dark:text-violet-300">GEMINI_API_KEY</code>) and is never shipped to browser JavaScript. Self-hosters configure <code className="font-mono text-xs text-violet-700 dark:text-violet-300">GEMINI_API_KEY</code> in their host secrets panel or <code className="font-mono text-xs">.env</code> file. When free-tier rate limits are temporarily reached, ImagePrompt.org displays a clear notice and keeps all non-AI tools (History, Comparison, Inspiration, and Tutorials) fully accessible.
        </p>
      </section>
    </div>
  );
};
