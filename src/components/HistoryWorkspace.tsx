import React, { useMemo, useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Search,
  Trash2,
} from 'lucide-react';
import { GENERATION_MODES, HistoryRecord, MODEL_FORMATS } from '../types';
import { downloadTextFile } from '../lib/api';

interface HistoryWorkspaceProps {
  records: HistoryRecord[];
  onOpenRecord: (record: HistoryRecord) => void;
  onDeleteRecord: (id: string) => void;
  onClearAll: () => void;
  onStartNew: () => void;
}

export const HistoryWorkspace: React.FC<HistoryWorkspaceProps> = ({
  records,
  onOpenRecord,
  onDeleteRecord,
  onClearAll,
  onStartNew,
}) => {
  const [search, setSearch] = useState('');
  const [filterKind, setFilterKind] = useState<'all' | 'image' | 'text' | 'batch'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((rec) => {
      if (filterKind !== 'all' && rec.kind !== filterKind) return false;
      if (!q) return true;
      return (
        rec.title.toLowerCase().includes(q) ||
        rec.prompt.toLowerCase().includes(q) ||
        rec.language.toLowerCase().includes(q)
      );
    });
  }, [records, search, filterKind]);

  const handleCopy = async (id: string, prompt: string) => {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore
    }
  };

  if (records.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 dark:border-[#252536] bg-white dark:bg-[#12121B] p-10 text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-400 flex items-center justify-center mx-auto">
          <Clock className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h3 className="font-display text-lg font-semibold text-[#111118] dark:text-white">
            No prompt history saved yet
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Prompts generated in Image to Prompt, Batch, or Text to Prompt are saved privately in your browser’s IndexedDB storage so you can reopen or copy them anytime.
          </p>
        </div>
        <button
          type="button"
          onClick={onStartNew}
          className="h-10 px-5 text-sm font-semibold rounded-lg bg-violet-700 hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-500 text-white transition-colors cursor-pointer"
        >
          Generate Your First Prompt
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Filter & Clear Bar */}
      <div className="rounded-xl border border-slate-200 dark:border-[#252536] bg-white dark:bg-[#12121B] p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <label htmlFor="history-search" className="sr-only">
              Search prompt history
            </label>
            <input
              id="history-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search prompts or filenames..."
              className="w-full h-9 pl-9 pr-3 text-sm rounded-lg border border-slate-200 dark:border-[#2A2A3D] bg-[#FAFAFC] dark:bg-[#0D0D14] text-[#111118] dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-600"
            />
          </div>

          <div className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-[#191926]">
            {(['all', 'image', 'text', 'batch'] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setFilterKind(k)}
                className={`px-3 py-1 text-xs font-medium rounded-md capitalize transition-colors cursor-pointer ${
                  filterKind === k
                    ? 'bg-white dark:bg-[#252538] text-[#111118] dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-[#111118] dark:hover:text-white'
                }`}
              >
                {k}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {filtered.length} of {records.length} saved
          </span>
          {confirmClear ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onClearAll();
                  setConfirmClear(false);
                }}
                className="h-8 px-3 text-xs font-semibold rounded-lg bg-red-600 hover:bg-red-700 text-white cursor-pointer"
              >
                Confirm Clear All
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="h-8 px-2.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#2A2A3D] text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="h-8 px-3 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#2A2A3D] text-red-600 dark:text-red-400 hover:border-red-400 cursor-pointer"
            >
              Clear All History
            </button>
          )}
        </div>
      </div>

      {/* History List */}
      <div className="space-y-3">
        {filtered.map((rec) => {
          const modeLabel = GENERATION_MODES.find((m) => m.id === rec.mode)?.label ?? rec.mode;
          const fmtLabel = MODEL_FORMATS.find((f) => f.id === rec.modelFormat)?.label ?? rec.modelFormat;
          const dateStr = new Date(rec.createdAt).toLocaleString(undefined, {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          });

          return (
            <article
              key={rec.id}
              className="rounded-xl border border-slate-200 dark:border-[#252536] bg-white dark:bg-[#12121B] p-4 sm:p-5 flex flex-col sm:flex-row gap-4"
            >
              {rec.imageDataUrl && (
                <div className="sm:w-32 shrink-0">
                  <div className="aspect-[4/3] rounded-lg overflow-hidden bg-[#F4F4F9] dark:bg-[#0D0D14] border border-slate-200/80 dark:border-[#232334]">
                    <img
                      src={rec.imageDataUrl}
                      alt={rec.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              )}

              <div className="flex-1 min-w-0 space-y-2.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h4 className="font-display text-sm font-semibold text-[#111118] dark:text-white truncate max-w-md">
                    {rec.title}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {rec.kind === 'text' ? 'Text to Prompt' : rec.kind === 'batch' ? 'Batch' : 'Image to Prompt'} · {modeLabel} · {fmtLabel} · {rec.language} · {dateStr}
                  </p>
                </div>

                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed line-clamp-3 whitespace-pre-wrap">
                  {rec.prompt}
                </p>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onOpenRecord(rec)}
                    className="inline-flex items-center gap-1.5 h-8 px-3 text-xs font-semibold rounded-lg bg-violet-700 hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-500 text-white cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Open in Studio
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy(rec.id, rec.prompt)}
                    className="inline-flex items-center gap-1.5 h-8 px-3 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#2A2A3D] text-slate-700 dark:text-slate-200 hover:border-violet-500 cursor-pointer"
                  >
                    {copiedId === rec.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedId === rec.id ? 'Copied' : 'Copy'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      downloadTextFile(`imageprompt-${rec.id}.txt`, rec.prompt)
                    }
                    className="inline-flex items-center gap-1.5 h-8 px-3 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#2A2A3D] text-slate-700 dark:text-slate-200 hover:border-violet-500 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    TXT
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteRecord(rec.id)}
                    aria-label={`Delete history record ${rec.title}`}
                    className="inline-flex items-center gap-1 h-8 px-2.5 text-xs font-medium text-slate-500 hover:text-red-600 dark:hover:text-red-400 cursor-pointer ml-auto"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            </article>
          );
        })}

        {filtered.length === 0 && (
          <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-8">
            No saved prompts match your current search filter.
          </p>
        )}
      </div>
    </div>
  );
};
