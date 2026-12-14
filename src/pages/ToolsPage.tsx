import React from 'react';
import { Clock, Columns2, Image as ImageIcon, Layers, Type as TypeIcon } from 'lucide-react';
import { HistoryRecord, PromptLanguage, StudioSubTab } from '../types';
import { ImageToPromptWorkspace } from '../components/ImageToPromptWorkspace';
import { TextToPromptWorkspace } from '../components/TextToPromptWorkspace';
import { BatchWorkspace } from '../components/BatchWorkspace';
import { ImageComparisonWorkspace } from '../components/ImageComparisonWorkspace';
import { HistoryWorkspace } from '../components/HistoryWorkspace';

interface ToolsPageProps {
  activeTab: StudioSubTab;
  onTabChange: (tab: StudioSubTab) => void;
  language: PromptLanguage;
  onLanguageChange: (lang: PromptLanguage) => void;
  history: HistoryRecord[];
  onSaveHistory: (record: HistoryRecord) => void;
  onDeleteHistory: (id: string) => void;
  onClearHistory: () => void;
  onOpenHistoryRecord: (record: HistoryRecord) => void;
  loadedRecord: HistoryRecord | null;
  loadedSampleUrl: string | null;
  loadedTextIdea: string;
  incomingBatchFiles: File[];
  onSwitchToBatchWithFiles: (files?: File[]) => void;
  onClearLoaded: () => void;
  onClearIncomingBatch: () => void;
}

export const ToolsPage: React.FC<ToolsPageProps> = ({
  activeTab,
  onTabChange,
  language,
  onLanguageChange,
  history,
  onSaveHistory,
  onDeleteHistory,
  onClearHistory,
  onOpenHistoryRecord,
  loadedRecord,
  loadedSampleUrl,
  loadedTextIdea,
  incomingBatchFiles,
  onSwitchToBatchWithFiles,
  onClearLoaded,
  onClearIncomingBatch,
}) => {
  const tabs: { id: StudioSubTab; label: string; icon: React.ReactNode; count?: number }[] = [
    { id: 'single', label: 'Image to Prompt', icon: <ImageIcon className="w-4 h-4" /> },
    { id: 'text', label: 'Text to Prompt', icon: <TypeIcon className="w-4 h-4" /> },
    { id: 'batch', label: 'Batch Images', icon: <Layers className="w-4 h-4" /> },
    { id: 'compare', label: 'Image Comparison', icon: <Columns2 className="w-4 h-4" /> },
    { id: 'history', label: 'Prompt History', icon: <Clock className="w-4 h-4" />, count: history.length },
  ];

  const tabMeta: Record<StudioSubTab, { title: string; subtitle: string }> = {
    single: {
      title: 'AI Image to Prompt Generator',
      subtitle:
        'Upload, drag and drop, paste (Ctrl+V), or load an image URL to extract an accurate, detailed prompt in 10 modes and 10 languages.',
    },
    text: {
      title: 'AI Text to Prompt Enhancer',
      subtitle:
        'Turn a basic concept or rough note into a structured, high-precision prompt formatted for Flux, Midjourney, Stable Diffusion, or JSON.',
    },
    batch: {
      title: 'Batch Image to Prompt',
      subtitle:
        'Upload multiple images together and generate separate prompts sequentially with per-item controls and batch export.',
    },
    compare: {
      title: 'Image Comparison Inspector',
      subtitle:
        'Compare your original reference image against an uploaded AI-generated output with a before/after slider, side-by-side view, zoom, and full-screen inspection.',
    },
    history: {
      title: 'Local Prompt History',
      subtitle:
        'Review, search, copy, reopen, or delete your previously generated prompts stored privately in your browser.',
    },
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <div className="space-y-5">
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111118] dark:text-white">
            {tabMeta[activeTab].title}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-3xl">
            {tabMeta[activeTab].subtitle}
          </p>
        </div>

        {/* Interactive Workspace Switcher */}
        <div
          role="tablist"
          aria-label="ImagePrompt.org Studio Tools"
          className="flex items-center gap-1.5 p-1.5 rounded-xl bg-slate-100 dark:bg-[#141420] border border-slate-200/80 dark:border-[#232334] overflow-x-auto"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => onTabChange(tab.id)}
                className={`inline-flex items-center gap-2 h-10 px-4 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-[#232336] text-violet-700 dark:text-violet-300 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-[#111118] dark:hover:text-white'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {typeof tab.count === 'number' && tab.count > 0 && (
                  <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    ({tab.count})
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Tool Panel */}
      <div>
        {activeTab === 'single' && (
          <ImageToPromptWorkspace
            language={language}
            onLanguageChange={onLanguageChange}
            onSaveHistory={onSaveHistory}
            onSwitchToBatch={onSwitchToBatchWithFiles}
            loadedRecord={loadedRecord}
            loadedSampleUrl={loadedSampleUrl}
            onClearLoaded={onClearLoaded}
          />
        )}

        {activeTab === 'text' && (
          <TextToPromptWorkspace
            language={language}
            onLanguageChange={onLanguageChange}
            onSaveHistory={onSaveHistory}
            initialIdea={loadedTextIdea}
            loadedRecord={loadedRecord}
            onClearLoaded={onClearLoaded}
          />
        )}

        {activeTab === 'batch' && (
          <BatchWorkspace
            language={language}
            onLanguageChange={onLanguageChange}
            onSaveHistory={onSaveHistory}
            incomingFiles={incomingBatchFiles}
            onClearIncomingFiles={onClearIncomingBatch}
          />
        )}

        {activeTab === 'compare' && <ImageComparisonWorkspace />}

        {activeTab === 'history' && (
          <HistoryWorkspace
            records={history}
            onOpenRecord={onOpenHistoryRecord}
            onDeleteRecord={onDeleteHistory}
            onClearAll={onClearHistory}
            onStartNew={() => onTabChange('single')}
          />
        )}
      </div>
    </div>
  );
};
