import React, { useEffect, useState } from 'react';
import { AlertCircle, Loader2, Wand2 } from 'lucide-react';
import {
  GENERATION_MODES,
  GenerationMode,
  HistoryRecord,
  MODEL_FORMATS,
  ModelFormat,
  PROMPT_LANGUAGES,
  PromptLanguage,
  TEXT_STYLES,
} from '../types';
import { generateTextToPrompt } from '../lib/api';
import { PromptResultPanel } from './PromptResultPanel';

interface TextToPromptWorkspaceProps {
  language: PromptLanguage;
  onLanguageChange: (lang: PromptLanguage) => void;
  onSaveHistory: (record: HistoryRecord) => void;
  initialIdea?: string;
  loadedRecord?: HistoryRecord | null;
  onClearLoaded?: () => void;
}

const STARTER_IDEAS = [
  'A quiet Scandinavian cabin overlooking a misty pine lake at dawn',
  'A minimalist ceramic coffee pour-over set on travertine stone in morning sunlight',
  'An ancient clockwork library built inside a cliffside cavern with warm lantern light',
  'Editorial studio portrait of a violinist in a dark wool coat with soft side lighting',
];

export const TextToPromptWorkspace: React.FC<TextToPromptWorkspaceProps> = ({
  language,
  onLanguageChange,
  onSaveHistory,
  initialIdea,
  loadedRecord,
  onClearLoaded,
}) => {
  const [inputText, setInputText] = useState<string>(initialIdea || '');
  const [style, setStyle] = useState<string>(TEXT_STYLES[0]);
  const [mode, setMode] = useState<GenerationMode>('detailed');
  const [modelFormat, setModelFormat] = useState<ModelFormat>('general');

  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [prompt, setPrompt] = useState<string>('');
  const [negativePrompt, setNegativePrompt] = useState<string>('');

  useEffect(() => {
    if (initialIdea) {
      setInputText(initialIdea);
      onClearLoaded?.();
    }
  }, [initialIdea, onClearLoaded]);

  useEffect(() => {
    if (!loadedRecord || loadedRecord.kind !== 'text') return;
    setInputText(loadedRecord.sourceText || loadedRecord.title);
    setPrompt(loadedRecord.prompt);
    setNegativePrompt(loadedRecord.negativePrompt || '');
    setMode(loadedRecord.mode);
    setModelFormat(loadedRecord.modelFormat);
    setErrorMsg('');
    onClearLoaded?.();
  }, [loadedRecord, onClearLoaded]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isGenerating) return;
    setIsGenerating(true);
    setErrorMsg('');
    try {
      const result = await generateTextToPrompt({
        inputText: inputText.trim(),
        mode,
        modelFormat,
        style,
        language,
      });
      setPrompt(result.prompt);
      setNegativePrompt(result.negativePrompt);

      onSaveHistory({
        id: `hist_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        createdAt: Date.now(),
        kind: 'text',
        title: inputText.trim().slice(0, 64),
        sourceText: inputText.trim(),
        prompt: result.prompt,
        negativePrompt: result.negativePrompt,
        mode,
        modelFormat,
        language,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to expand text into prompt.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleGenerate}
        className="rounded-xl border border-slate-200 dark:border-[#252536] bg-white dark:bg-[#12121B] p-5 sm:p-6 space-y-6"
      >
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="text-to-prompt-input"
              className="font-display text-base font-semibold text-[#111118] dark:text-white"
            >
              Describe your basic image idea
            </label>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {inputText.length} / 4000
            </span>
          </div>
          <textarea
            id="text-to-prompt-input"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            rows={4}
            maxLength={4000}
            placeholder="Example: A cozy Tokyo ramen shop on a rainy evening with warm steam rising from a bowl..."
            className="w-full rounded-lg border border-slate-200 dark:border-[#2A2A3D] bg-[#FAFAFC] dark:bg-[#0D0D14] p-4 text-sm text-[#111118] dark:text-white leading-relaxed focus:outline-none focus:ring-2 focus:ring-violet-600 resize-y"
          />

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-1 text-xs">
            <span className="text-slate-500 dark:text-slate-400">Try an idea:</span>
            {STARTER_IDEAS.map((idea) => (
              <button
                key={idea}
                type="button"
                onClick={() => setInputText(idea)}
                className="text-violet-700 dark:text-violet-400 hover:underline text-left cursor-pointer"
              >
                {idea.length > 48 ? `${idea.slice(0, 48)}...` : idea}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="text-style-select"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Visual Style
            </label>
            <select
              id="text-style-select"
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              className="w-full h-10 px-3 text-sm rounded-lg border border-slate-200 dark:border-[#2A2A3D] bg-[#FAFAFC] dark:bg-[#161622] text-[#111118] dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-600 cursor-pointer"
            >
              {TEXT_STYLES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="text-mode-select"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Generation Mode
            </label>
            <select
              id="text-mode-select"
              value={mode}
              onChange={(e) => setMode(e.target.value as GenerationMode)}
              className="w-full h-10 px-3 text-sm rounded-lg border border-slate-200 dark:border-[#2A2A3D] bg-[#FAFAFC] dark:bg-[#161622] text-[#111118] dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-600 cursor-pointer"
            >
              {GENERATION_MODES.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="text-format-select"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Prompt Format
            </label>
            <select
              id="text-format-select"
              value={modelFormat}
              onChange={(e) => setModelFormat(e.target.value as ModelFormat)}
              className="w-full h-10 px-3 text-sm rounded-lg border border-slate-200 dark:border-[#2A2A3D] bg-[#FAFAFC] dark:bg-[#161622] text-[#111118] dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-600 cursor-pointer"
            >
              {MODEL_FORMATS.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="text-lang-select"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Output Language
            </label>
            <select
              id="text-lang-select"
              value={language}
              onChange={(e) => onLanguageChange(e.target.value as PromptLanguage)}
              className="w-full h-10 px-3 text-sm rounded-lg border border-slate-200 dark:border-[#2A2A3D] bg-[#FAFAFC] dark:bg-[#161622] text-[#111118] dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-600 cursor-pointer"
            >
              {PROMPT_LANGUAGES.map((lang) => (
                <option key={lang.id} value={lang.id}>
                  {lang.label} ({lang.native})
                </option>
              ))}
            </select>
          </div>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3.5 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 text-sm text-red-800 dark:text-red-200"
          >
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2 border-t border-slate-200/80 dark:border-[#232334]">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Expands basic notes into rich, model-ready prompt syntax with lighting, lens, and atmosphere cues.
          </p>
          <button
            type="submit"
            disabled={!inputText.trim() || isGenerating}
            className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-lg bg-violet-700 hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-500 disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Enhancing Prompt...
              </>
            ) : (
              <>
                <Wand2 className="w-4 h-4" />
                Generate Enhanced Prompt
              </>
            )}
          </button>
        </div>
      </form>

      {prompt && (
        <PromptResultPanel
          prompt={prompt}
          negativePrompt={negativePrompt}
          mode={mode}
          modelFormat={modelFormat}
          language={language}
          onPromptChange={(nextPrompt, nextNeg) => {
            setPrompt(nextPrompt);
            if (typeof nextNeg === 'string') setNegativePrompt(nextNeg);
          }}
          onError={(msg) => setErrorMsg(msg)}
        />
      )}
    </div>
  );
};
