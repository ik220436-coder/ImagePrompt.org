import React from 'react';
import {
  ArrowRight,
  Clock,
  Columns2,
  Image as ImageIcon,
  Layers,
  Languages,
  Sliders,
  Type as TypeIcon,
} from 'lucide-react';
import { HistoryRecord, PageId, PromptLanguage, StudioSubTab } from '../types';
import { INSPIRATION_EXAMPLES, STUDIO_ASSETS } from '../data/inspirationData';
import { ImageToPromptWorkspace } from '../components/ImageToPromptWorkspace';
import { AdUnit } from '../components/AdUnit';

interface HomePageProps {
  language: PromptLanguage;
  onLanguageChange: (lang: PromptLanguage) => void;
  onNavigate: (page: PageId, subTab?: StudioSubTab) => void;
  onSaveHistory: (record: HistoryRecord) => void;
  onSwitchToBatchWithFiles: (files?: File[]) => void;
  onOpenInspirationSample: (imageUrl: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  language,
  onLanguageChange,
  onNavigate,
  onSaveHistory,
  onSwitchToBatchWithFiles,
  onOpenInspirationSample,
}) => {
  const scrollToQuickStudio = () => {
    const el = document.getElementById('quick-studio');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      onNavigate('image-to-prompt', 'single');
    }
  };

  const featuredExamples = INSPIRATION_EXAMPLES.filter((item) => item.imageUrl).slice(0, 4);

  return (
    <div className="space-y-20">
      <div className="space-y-8">
      {/* Hero Split */}
      <section className="pt-10 sm:pt-14 lg:pt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Hero Left Copy */}
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-xs font-semibold text-violet-700 dark:text-violet-400 tracking-wide">
                ImagePrompt.org · 100% Free Forever · No Subscriptions or Credits
              </p>

              <h1
                className="font-display font-bold tracking-tight text-[#111118] dark:text-white text-balance leading-[1.08]"
                style={{ fontSize: 'clamp(2.25rem, 4.2vw, 3.65rem)' }}
              >
                Free AI Image to Prompt Generator
              </h1>

              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                Upload any image and let AI transform it into a detailed, creative and accurate image generation prompt.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={scrollToQuickStudio}
                  className="inline-flex items-center gap-2 h-12 px-6 rounded-lg bg-violet-700 hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-500 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Try It Now
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('text-to-prompt', 'text')}
                  className="inline-flex items-center gap-2 h-12 px-5 rounded-lg border border-slate-200 dark:border-[#2A2A3D] bg-white dark:bg-[#12121B] text-[#111118] dark:text-white hover:border-violet-500 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Open Text to Prompt
                </button>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400">
                Supports PNG, JPG, JPEG, WEBP · Paste with Ctrl+V · Formats for Flux, Midjourney, Stable Diffusion & JSON
              </p>
            </div>

            {/* Hero Right Focal Showcase */}
            <div className="lg:col-span-6">
              <div className="h-full rounded-xl border border-slate-200 dark:border-[#252536] bg-white dark:bg-[#12121B] overflow-hidden flex flex-col">
                <div className="relative aspect-[16/10] lg:aspect-auto lg:flex-1 min-h-[240px] bg-[#0D0D14]">
                  <img
                    src={STUDIO_ASSETS.kyoto}
                    alt="Rain-slicked Kyoto alleyway at twilight analyzed by ImagePrompt.org"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-4 flex items-end justify-between gap-3">
                    <div className="text-white">
                      <p className="text-xs font-medium text-violet-200">
                        Visual Analysis Preview · Cinematic Prompt
                      </p>
                      <p className="text-sm font-semibold mt-0.5">
                        Twilight Lantern Alley in Kyoto
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenInspirationSample(STUDIO_ASSETS.kyoto)}
                      className="h-8 px-3 rounded-lg bg-white/95 hover:bg-white text-slate-900 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Analyze This Image
                    </button>
                  </div>
                </div>

                <div className="p-4 sm:p-5 border-t border-slate-200/80 dark:border-[#232334] space-y-2.5 bg-[#FAFAFC] dark:bg-[#101018]">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-violet-700 dark:text-violet-400">
                      Extracted Prompt Output
                    </span>
                    <span className="tabular-nums">Flux · English</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed line-clamp-3">
                    Cinematic 35mm film still of a quiet rain-slicked Kyoto backstreet at blue hour, warm amber paper lanterns reflecting across dark wet cobblestones, solitary figure with umbrella walking into soft evening mist, anamorphic depth of field.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Full-width 4-Column Capability Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 border border-slate-200 dark:border-[#252536] rounded-xl bg-white dark:bg-[#12121B] divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-[#232334]">
            <div className="p-5">
              <p className="font-display text-2xl font-bold text-[#111118] dark:text-white tabular-nums">
                100% Free
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                No plans, credits, or paywalls
              </p>
            </div>
            <div className="p-5">
              <p className="font-display text-2xl font-bold text-[#111118] dark:text-white tabular-nums">
                10 Modes
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                General, Structured, JSON, Cinema & more
              </p>
            </div>
            <div className="p-5">
              <p className="font-display text-2xl font-bold text-[#111118] dark:text-white tabular-nums">
                7 Formats
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Flux, Midjourney, Stable Diffusion & JSON
              </p>
            </div>
            <div className="p-5">
              <p className="font-display text-2xl font-bold text-[#111118] dark:text-white tabular-nums">
                10 Languages
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                English, Hindi, Spanish, Japanese & more
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3rd Ad (160x300): Between 100% Free / 10 Modes strip and Image to Prompt Workspace */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-slate-200 dark:border-[#252536] bg-white dark:bg-[#12121B] p-3 flex justify-center">
          <AdUnit
            adKey="45df1fc73a630bf327195e5d04c9fe38"
            width={160}
            height={300}
            title="Advertisement above Image to Prompt Workspace"
          />
        </div>
      </div>

      {/* Immediate Live Workspace */}
      <section id="quick-studio" className="scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111118] dark:text-white">
                Image to Prompt Workspace
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Upload, paste, or link an image below to run real Gemini visual analysis right away.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-violet-700 dark:text-violet-400">
              <button
                type="button"
                onClick={() => onNavigate('image-to-prompt', 'batch')}
                className="hover:underline cursor-pointer"
              >
                Batch Upload
              </button>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
              <button
                type="button"
                onClick={() => onNavigate('text-to-prompt', 'text')}
                className="hover:underline cursor-pointer"
              >
                Text to Prompt
              </button>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
              <button
                type="button"
                onClick={() => onNavigate('image-to-prompt', 'compare')}
                className="hover:underline cursor-pointer"
              >
                Image Comparison
              </button>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
              <button
                type="button"
                onClick={() => onNavigate('image-to-prompt', 'history')}
                className="hover:underline cursor-pointer"
              >
                History
              </button>
            </div>
          </div>

          <ImageToPromptWorkspace
            language={language}
            onLanguageChange={onLanguageChange}
            onSaveHistory={onSaveHistory}
            onSwitchToBatch={onSwitchToBatchWithFiles}
          />
        </div>
      </section>
      </div>

      {/* Asymmetric Feature Architecture */}
      <section>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111118] dark:text-white text-balance">
              Everything you need to reverse-engineer and refine prompts—100% free
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2">
              Every tool on ImagePrompt.org works directly in your browser without accounts, subscriptions, or locked tiers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            <div className="md:col-span-7 rounded-xl border border-slate-200 dark:border-[#252536] bg-white dark:bg-[#12121B] p-6 flex flex-col justify-between gap-6">
              <div className="space-y-2.5">
                <div className="w-10 h-10 rounded-lg bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-400 flex items-center justify-center">
                  <ImageIcon className="w-5 h-5" />
                </div>
                <h3 className="font-display text-xl font-semibold text-[#111118] dark:text-white">
                  01. Grounded 17-Point Visual Analysis
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Inspects main subject, characters, objects, background, environment, lighting, camera angle, composition, color palette, textures, clothing, expressions, art style, mood, atmosphere, and image quality—strictly from what is actually visible in your image.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('image-to-prompt', 'single')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-violet-700 dark:text-violet-400 hover:underline self-start cursor-pointer"
              >
                Open Image to Prompt
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="md:col-span-5 rounded-xl border border-slate-200 dark:border-[#252536] bg-white dark:bg-[#12121B] p-6 flex flex-col justify-between gap-6">
              <div className="space-y-2.5">
                <div className="w-10 h-10 rounded-lg bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-400 flex items-center justify-center">
                  <TypeIcon className="w-5 h-5" />
                </div>
                <h3 className="font-display text-xl font-semibold text-[#111118] dark:text-white">
                  02. Text to Prompt Expansion
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Start from a one-line rough idea and expand it into a richly detailed, format-ready prompt tailored for photography, cinema, anime, graphic design, or JSON schemas.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('text-to-prompt', 'text')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-violet-700 dark:text-violet-400 hover:underline self-start cursor-pointer"
              >
                Open Text to Prompt
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="md:col-span-4 rounded-xl border border-slate-200 dark:border-[#252536] bg-white dark:bg-[#12121B] p-6 space-y-3">
              <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-[#1A1A28] text-violet-700 dark:text-violet-400 flex items-center justify-center">
                <Sliders className="w-4 h-4" />
              </div>
              <h3 className="font-display text-base font-semibold text-[#111118] dark:text-white">
                03. Interactive AI Customization
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Shorten, expand, improve, change artistic style, adjust lighting, shift camera angles, or alter composition with one click and export to TXT or JSON.
              </p>
            </div>

            <div className="md:col-span-4 rounded-xl border border-slate-200 dark:border-[#252536] bg-white dark:bg-[#12121B] p-6 space-y-3">
              <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-[#1A1A28] text-violet-700 dark:text-violet-400 flex items-center justify-center">
                <Layers className="w-4 h-4" />
              </div>
              <h3 className="font-display text-base font-semibold text-[#111118] dark:text-white">
                04. Batch Image Processing
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Queue multiple images together, track each item’s status, copy or regenerate individually, and export the entire batch in one file.
              </p>
            </div>

            <div className="md:col-span-4 rounded-xl border border-slate-200 dark:border-[#252536] bg-white dark:bg-[#12121B] p-6 space-y-3">
              <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-[#1A1A28] text-violet-700 dark:text-violet-400 flex items-center justify-center">
                <Columns2 className="w-4 h-4" />
              </div>
              <h3 className="font-display text-base font-semibold text-[#111118] dark:text-white">
                05. Comparison & Local History
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Inspect original vs AI-generated images with a before/after slider and zoom, while keeping your past prompts privately in browser IndexedDB.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-200/80 dark:border-[#232334] text-sm text-slate-600 dark:text-slate-400">
            <div className="flex items-center gap-6 flex-wrap">
              <span className="inline-flex items-center gap-2">
                <Languages className="w-4 h-4 text-violet-700 dark:text-violet-400" />
                10 Prompt Output Languages
              </span>
              <span className="inline-flex items-center gap-2">
                <Clock className="w-4 h-4 text-violet-700 dark:text-violet-400" />
                Private IndexedDB History
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('free-features')}
              className="text-sm font-semibold text-violet-700 dark:text-violet-400 hover:underline cursor-pointer"
            >
              Explore all Free Features →
            </button>
          </div>
        </div>
      </section>

      {/* Inspiration Preview */}
      <section>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111118] dark:text-white">
                Prompt Inspiration Gallery
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Study real-world prompt structures across photography, architecture, anime, product design, and fantasy.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('inspiration')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-violet-700 dark:text-violet-400 hover:underline cursor-pointer"
            >
              Browse All 10 Categories
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredExamples.map((example) => (
              <button
                key={example.id}
                type="button"
                onClick={() => onNavigate('inspiration')}
                className="group text-left rounded-xl border border-slate-200 dark:border-[#252536] bg-white dark:bg-[#12121B] overflow-hidden hover:border-violet-500 transition-colors cursor-pointer flex flex-col"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#0D0D14]">
                  <img
                    src={example.imageUrl}
                    alt={example.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-4 space-y-1.5 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {example.category} · {example.modelFormat}
                    </p>
                    <h3 className="font-display text-sm font-semibold text-[#111118] dark:text-white mt-0.5">
                      {example.title}
                    </h3>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 pt-1">
                    {example.prompt}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
