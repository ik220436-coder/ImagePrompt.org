import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  Loader2,
  Play,
  RefreshCw,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  GENERATION_MODES,
  GenerationMode,
  HistoryRecord,
  MODEL_FORMATS,
  ModelFormat,
  PROMPT_LANGUAGES,
  PromptLanguage,
} from '../types';
import {
  createCompressedThumbnail,
  downloadTextFile,
  fileToDataUrl,
  generateImageToPrompt,
} from '../lib/api';

interface BatchItem {
  id: string;
  fileName: string;
  dataUrl: string;
  base64: string;
  mimeType: string;
  status: 'queued' | 'processing' | 'done' | 'error';
  prompt?: string;
  negativePrompt?: string;
  error?: string;
}

interface BatchWorkspaceProps {
  language: PromptLanguage;
  onLanguageChange: (lang: PromptLanguage) => void;
  onSaveHistory: (record: HistoryRecord) => void;
  incomingFiles?: File[];
  onClearIncomingFiles?: () => void;
}

const ACCEPTED_MIME = new Set(['image/png', 'image/jpeg', 'image/jpg', 'image/webp']);

export const BatchWorkspace: React.FC<BatchWorkspaceProps> = ({
  language,
  onLanguageChange,
  onSaveHistory,
  incomingFiles,
  onClearIncomingFiles,
}) => {
  const [items, setItems] = useState<BatchItem[]>([]);
  const [mode, setMode] = useState<GenerationMode>('general');
  const [modelFormat, setModelFormat] = useState<ModelFormat>('general');
  const [isRunning, setIsRunning] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [globalError, setGlobalError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback(async (files: FileList | File[]) => {
    const validFiles = Array.from(files).filter((f) => ACCEPTED_MIME.has(f.type.toLowerCase()));
    if (!validFiles.length) {
      setGlobalError('Please select PNG, JPG, JPEG, or WEBP image files.');
      return;
    }
    setGlobalError('');

    const newItems: BatchItem[] = [];
    for (const file of validFiles) {
      if (file.size > 15 * 1024 * 1024) continue;
      try {
        const parsed = await fileToDataUrl(file);
        newItems.push({
          id: `batch_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          fileName: file.name,
          dataUrl: parsed.dataUrl,
          base64: parsed.base64,
          mimeType: parsed.mimeType,
          status: 'queued',
        });
      } catch {
        // Skip unreadable file
      }
    }

    if (newItems.length) {
      setItems((prev) => [...prev, ...newItems]);
    }
  }, []);

  useEffect(() => {
    if (incomingFiles && incomingFiles.length > 0) {
      addFiles(incomingFiles);
      onClearIncomingFiles?.();
    }
  }, [incomingFiles, addFiles, onClearIncomingFiles]);

  const processSingleItem = useCallback(
    async (item: BatchItem): Promise<boolean> => {
      setItems((prev) =>
        prev.map((x) =>
          x.id === item.id ? { ...x, status: 'processing', error: undefined } : x
        )
      );

      try {
        const result = await generateImageToPrompt({
          imageBase64: item.base64,
          mimeType: item.mimeType,
          mode,
          modelFormat,
          language,
        });

        setItems((prev) =>
          prev.map((x) =>
            x.id === item.id
              ? {
                  ...x,
                  status: 'done',
                  prompt: result.prompt,
                  negativePrompt: result.negativePrompt,
                }
              : x
          )
        );

        const thumb = await createCompressedThumbnail(item.dataUrl);
        onSaveHistory({
          id: `hist_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          createdAt: Date.now(),
          kind: 'batch',
          title: item.fileName,
          imageDataUrl: thumb,
          prompt: result.prompt,
          negativePrompt: result.negativePrompt,
          mode,
          modelFormat,
          language,
          analysis: result.analysis,
        });

        return true;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Generation failed.';
        setItems((prev) =>
          prev.map((x) =>
            x.id === item.id ? { ...x, status: 'error', error: msg } : x
          )
        );
        // Stop remaining batch automatically if free-tier quota is exhausted
        if (msg.includes('Free AI generation limit temporarily reached')) {
          setGlobalError(msg);
          return false;
        }
        return true;
      }
    },
    [mode, modelFormat, language, onSaveHistory]
  );

  const handleRunBatch = async () => {
    if (isRunning) return;
    const pending = items.filter((i) => i.status === 'queued' || i.status === 'error');
    if (!pending.length) return;

    setIsRunning(true);
    setGlobalError('');

    // Process sequentially to respect Google AI Studio Free Tier rate limits
    for (const item of pending) {
      const shouldContinue = await processSingleItem(item);
      if (!shouldContinue) break;
    }

    setIsRunning(false);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setGlobalError('Could not copy to clipboard.');
    }
  };

  const handleExportAll = (format: 'txt' | 'json') => {
    const completed = items.filter((i) => i.status === 'done' && i.prompt);
    if (!completed.length) return;

    if (format === 'json') {
      const payload = completed.map((i) => ({
        fileName: i.fileName,
        mode,
        modelFormat,
        language,
        prompt: i.prompt,
        negativePrompt: i.negativePrompt || '',
      }));
      downloadTextFile(
        `imageprompt-batch-${Date.now()}.json`,
        JSON.stringify(payload, null, 2),
        'application/json;charset=utf-8'
      );
    } else {
      const lines = completed.map(
        (i, idx) =>
          `=== ${idx + 1}. ${i.fileName} ===\n${i.prompt}\n${
            i.negativePrompt ? `\nNegative Prompt: ${i.negativePrompt}\n` : ''
          }`
      );
      downloadTextFile(`imageprompt-batch-${Date.now()}.txt`, lines.join('\n\n'));
    }
  };

  const completedCount = items.filter((i) => i.status === 'done').length;

  return (
    <div className="space-y-6">
      {/* Batch Controls & Dropzone */}
      <div className="rounded-xl border border-slate-200 dark:border-[#252536] bg-white dark:bg-[#12121B] p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="batch-mode" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Generation Mode
            </label>
            <select
              id="batch-mode"
              value={mode}
              onChange={(e) => setMode(e.target.value as GenerationMode)}
              className="w-full h-10 px-3 text-sm rounded-lg border border-slate-200 dark:border-[#2A2A3D] bg-[#FAFAFC] dark:bg-[#161622] text-[#111118] dark:text-white"
            >
              {GENERATION_MODES.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="batch-format" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Prompt Format
            </label>
            <select
              id="batch-format"
              value={modelFormat}
              onChange={(e) => setModelFormat(e.target.value as ModelFormat)}
              className="w-full h-10 px-3 text-sm rounded-lg border border-slate-200 dark:border-[#2A2A3D] bg-[#FAFAFC] dark:bg-[#161622] text-[#111118] dark:text-white"
            >
              {MODEL_FORMATS.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="batch-lang" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Output Language
            </label>
            <select
              id="batch-lang"
              value={language}
              onChange={(e) => onLanguageChange(e.target.value as PromptLanguage)}
              className="w-full h-10 px-3 text-sm rounded-lg border border-slate-200 dark:border-[#2A2A3D] bg-[#FAFAFC] dark:bg-[#161622] text-[#111118] dark:text-white"
            >
              {PROMPT_LANGUAGES.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.label} ({l.native})
                </option>
              ))}
            </select>
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) addFiles(e.target.files);
            e.target.value = '';
          }}
        />

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            if (e.dataTransfer.files?.length) addFiles(e.dataTransfer.files);
          }}
          className={`rounded-lg border-2 border-dashed p-6 text-center transition-colors ${
            isDragging
              ? 'border-violet-600 bg-violet-50/40 dark:bg-violet-950/20'
              : 'border-slate-200 dark:border-[#2A2A3D] bg-[#FAFAFC] dark:bg-[#0D0D14]'
          }`}
        >
          <Upload className="w-6 h-6 mx-auto text-violet-700 dark:text-violet-400 mb-2" />
          <p className="text-sm font-semibold text-[#111118] dark:text-white">
            Drop multiple images here or browse files
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            PNG, JPG, JPEG, WEBP · Images are processed sequentially to stay within free-tier rate limits.
          </p>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-4 h-9 px-4 text-xs font-semibold rounded-lg bg-violet-700 hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-500 text-white transition-colors cursor-pointer"
          >
            Add Images to Queue
          </button>
        </div>

        {globalError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3.5 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 text-sm text-red-800 dark:text-red-200"
          >
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{globalError}</span>
          </div>
        )}

        {items.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200/80 dark:border-[#232334]">
            <p className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
              {items.length} {items.length === 1 ? 'image' : 'images'} queued · {completedCount} completed
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {completedCount > 0 && (
                <>
                  <button
                    type="button"
                    onClick={() => handleExportAll('txt')}
                    className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#2A2A3D] text-slate-700 dark:text-slate-200 hover:border-violet-500 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export All TXT
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExportAll('json')}
                    className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#2A2A3D] text-slate-700 dark:text-slate-200 hover:border-violet-500 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export All JSON
                  </button>
                </>
              )}
              <button
                type="button"
                disabled={isRunning}
                onClick={() => setItems([])}
                className="h-9 px-3 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#2A2A3D] text-slate-600 dark:text-slate-300 hover:text-red-600 cursor-pointer disabled:opacity-50"
              >
                Clear Queue
              </button>
              <button
                type="button"
                disabled={isRunning || !items.some((i) => i.status === 'queued' || i.status === 'error')}
                onClick={handleRunBatch}
                className="inline-flex items-center gap-1.5 h-9 px-4 text-xs font-semibold rounded-lg bg-violet-700 hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-500 disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500 text-white transition-colors cursor-pointer"
              >
                {isRunning ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                {isRunning ? 'Processing Queue...' : 'Generate All Prompts'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Batch Queue Results */}
      {items.length > 0 && (
        <div className="space-y-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200 dark:border-[#252536] bg-white dark:bg-[#12121B] p-4 sm:p-5 flex flex-col sm:flex-row gap-4"
            >
              <div className="sm:w-36 shrink-0">
                <div className="aspect-[4/3] rounded-lg overflow-hidden bg-[#F4F4F9] dark:bg-[#0D0D14] border border-slate-200/80 dark:border-[#232334]">
                  <img
                    src={item.dataUrl}
                    alt={item.fileName}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="text-xs font-medium text-[#111118] dark:text-slate-200 truncate mt-2">
                  {item.fileName}
                </p>
                <p className="text-[11px] mt-0.5 font-medium">
                  {item.status === 'queued' && (
                    <span className="text-slate-500 dark:text-slate-400">Queued</span>
                  )}
                  {item.status === 'processing' && (
                    <span className="text-violet-700 dark:text-violet-400 inline-flex items-center gap-1">
                      <Loader2 className="w-3 h-3 animate-spin" />
                      Analyzing image
                    </span>
                  )}
                  {item.status === 'done' && (
                    <span className="text-emerald-700 dark:text-emerald-400">Completed</span>
                  )}
                  {item.status === 'error' && (
                    <span className="text-red-600 dark:text-red-400">Failed</span>
                  )}
                </p>
              </div>

              <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                {item.prompt ? (
                  <p className="text-sm text-[#111118] dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
                    {item.prompt}
                  </p>
                ) : item.error ? (
                  <p className="text-sm text-red-700 dark:text-red-300">{item.error}</p>
                ) : (
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {item.status === 'processing'
                      ? 'Gemini AI is analyzing subject, lighting, camera angle, and visual details...'
                      : 'Waiting in queue. Click "Generate All Prompts" or "Regenerate" to analyze.'}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-[#1E1E2C]">
                  {item.prompt && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleCopy(item.id, item.prompt!)}
                        className="inline-flex items-center gap-1.5 h-8 px-3 text-xs font-semibold rounded-lg bg-violet-700 hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-500 text-white cursor-pointer"
                      >
                        {copiedId === item.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        {copiedId === item.id ? 'Copied' : 'Copy'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          downloadTextFile(
                            `${item.fileName.replace(/\.[^.]+$/, '')}-prompt.txt`,
                            item.prompt!
                          )
                        }
                        className="inline-flex items-center gap-1.5 h-8 px-3 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#2A2A3D] text-slate-700 dark:text-slate-200 hover:border-violet-500 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Download
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    disabled={isRunning || item.status === 'processing'}
                    onClick={() => processSingleItem(item)}
                    className="inline-flex items-center gap-1.5 h-8 px-3 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#2A2A3D] text-slate-700 dark:text-slate-200 hover:border-violet-500 disabled:opacity-50 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    {item.prompt ? 'Regenerate' : 'Generate Now'}
                  </button>
                  <button
                    type="button"
                    disabled={item.status === 'processing'}
                    onClick={() => setItems((prev) => prev.filter((x) => x.id !== item.id))}
                    className="inline-flex items-center gap-1 h-8 px-2.5 text-xs font-medium rounded-lg text-slate-500 hover:text-red-600 dark:hover:text-red-400 cursor-pointer ml-auto"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
