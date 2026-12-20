import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ClipboardPaste,
  Image as ImageIcon,
  Link2,
  Loader2,
  Replace,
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
  VisualAnalysis,
} from '../types';
import {
  createCompressedThumbnail,
  fetchImageFromUrl,
  fileToDataUrl,
  generateImageToPrompt,
  isSupportedImageFile,
  localAssetUrlToImageData,
  optimizeImagePayload,
} from '../lib/api';
import { SAMPLE_STUDIO_IMAGES } from '../data/inspirationData';
import { PromptResultPanel } from './PromptResultPanel';
import { AdUnit } from './AdUnit';

interface ImageToPromptWorkspaceProps {
  language: PromptLanguage;
  onLanguageChange: (lang: PromptLanguage) => void;
  onSaveHistory: (record: HistoryRecord) => void;
  onSwitchToBatch: (files?: File[]) => void;
  loadedRecord?: HistoryRecord | null;
  loadedSampleUrl?: string | null;
  onClearLoaded?: () => void;
}

export const ImageToPromptWorkspace: React.FC<ImageToPromptWorkspaceProps> = ({
  language,
  onLanguageChange,
  onSaveHistory,
  onSwitchToBatch,
  loadedRecord,
  loadedSampleUrl,
  onClearLoaded,
}) => {
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('image/jpeg');
  const [fileName, setFileName] = useState<string>('');
  const [urlInput, setUrlInput] = useState<string>('');
  const [showUrlBar, setShowUrlBar] = useState<boolean>(false);
  const [isLoadingUrl, setIsLoadingUrl] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const [mode, setMode] = useState<GenerationMode>('general');
  const [modelFormat, setModelFormat] = useState<ModelFormat>('general');

  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [prompt, setPrompt] = useState<string>('');
  const [negativePrompt, setNegativePrompt] = useState<string>('');
  const [analysis, setAnalysis] = useState<VisualAnalysis | undefined>(undefined);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Hydrate if user opened an item from Prompt History
  useEffect(() => {
    if (!loadedRecord || loadedRecord.kind === 'text') return;
    setPrompt(loadedRecord.prompt);
    setNegativePrompt(loadedRecord.negativePrompt || '');
    setMode(loadedRecord.mode);
    setModelFormat(loadedRecord.modelFormat);
    setAnalysis(loadedRecord.analysis);
    setFileName(loadedRecord.title);
    if (loadedRecord.imageDataUrl) {
      setImageDataUrl(loadedRecord.imageDataUrl);
      const match = loadedRecord.imageDataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
      if (match) {
        setMimeType(match[1]);
        setImageBase64(match[2]);
      }
    }
    setErrorMsg('');
    onClearLoaded?.();
  }, [loadedRecord, onClearLoaded]);

  // Hydrate if user clicked "Analyze in Studio" from Inspiration
  useEffect(() => {
    if (!loadedSampleUrl) return;
    let active = true;
    setErrorMsg('');
    localAssetUrlToImageData(loadedSampleUrl)
      .then((img) => {
        if (!active) return;
        setImageDataUrl(img.dataUrl);
        setImageBase64(img.base64);
        setMimeType(img.mimeType);
        setFileName('inspiration-sample.jpg');
        setPrompt('');
        setNegativePrompt('');
        setAnalysis(undefined);
        onClearLoaded?.();
      })
      .catch(() => {
        if (active) setErrorMsg('Could not load the selected sample image.');
      });
    return () => {
      active = false;
    };
  }, [loadedSampleUrl, onClearLoaded]);

  const loadFiles = useCallback(
    async (files: FileList | File[]) => {
      const list = Array.from(files).filter((f) => isSupportedImageFile(f));
      if (!list.length) {
        setErrorMsg('Please select a PNG, JPG, JPEG, or WEBP image file.');
        return;
      }

      // If user drops/selects multiple files, route straight into Batch Image to Prompt
      if (list.length > 1) {
        onSwitchToBatch(list);
        return;
      }

      const file = list[0];
      if (file.size > 15 * 1024 * 1024) {
        setErrorMsg('Image exceeds 15 MB. Please upload a smaller image.');
        return;
      }

      setErrorMsg('');
      try {
        const parsed = await fileToDataUrl(file);
        setImageDataUrl(parsed.dataUrl);
        setImageBase64(parsed.base64);
        setMimeType(parsed.mimeType);
        setFileName(file.name);
        setPrompt('');
        setNegativePrompt('');
        setAnalysis(undefined);
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Unable to read this image file.');
      }
    },
    [onSwitchToBatch]
  );

  // Global Ctrl+V / Cmd+V clipboard paste listener while workspace is mounted
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }
      const items = e.clipboardData?.items;
      if (!items) return;
      const pastedFiles: File[] = [];
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (item.kind === 'file' && item.type.startsWith('image/')) {
          const f = item.getAsFile();
          if (f) pastedFiles.push(f);
        }
      }
      if (pastedFiles.length > 0) {
        e.preventDefault();
        loadFiles(pastedFiles);
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [loadFiles]);

  const handleUrlSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim() || isLoadingUrl) return;
    setIsLoadingUrl(true);
    setErrorMsg('');
    try {
      const fetched = await fetchImageFromUrl(urlInput.trim());
      const rawDataUrl = `data:${fetched.mimeType};base64,${fetched.base64}`;
      const optimized = await optimizeImagePayload(rawDataUrl, fetched.mimeType);
      setImageDataUrl(optimized.dataUrl);
      setImageBase64(optimized.base64);
      setMimeType(optimized.mimeType);
      setFileName(fetched.fileName);
      setPrompt('');
      setNegativePrompt('');
      setAnalysis(undefined);
      setUrlInput('');
      setShowUrlBar(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not fetch image from that URL.');
    } finally {
      setIsLoadingUrl(false);
    }
  };

  const handleLoadSample = async (sampleUrl: string, label: string) => {
    setErrorMsg('');
    try {
      const parsed = await localAssetUrlToImageData(sampleUrl);
      setImageDataUrl(parsed.dataUrl);
      setImageBase64(parsed.base64);
      setMimeType(parsed.mimeType);
      setFileName(`${label}.jpg`);
      setPrompt('');
      setNegativePrompt('');
      setAnalysis(undefined);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not load sample image.');
    }
  };

  const handleRemoveImage = () => {
    setImageDataUrl(null);
    setImageBase64(null);
    setFileName('');
    setPrompt('');
    setNegativePrompt('');
    setAnalysis(undefined);
    setErrorMsg('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleGenerate = async () => {
    if (!imageBase64 || isGenerating) return;
    setIsGenerating(true);
    setErrorMsg('');
    try {
      const result = await generateImageToPrompt({
        imageBase64,
        mimeType,
        mode,
        modelFormat,
        language,
      });
      setPrompt(result.prompt);
      setNegativePrompt(result.negativePrompt);
      setAnalysis(result.analysis);

      const thumb = imageDataUrl ? await createCompressedThumbnail(imageDataUrl) : undefined;
      onSaveHistory({
        id: `hist_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        createdAt: Date.now(),
        kind: 'image',
        title: fileName || 'Uploaded Image',
        imageDataUrl: thumb,
        prompt: result.prompt,
        negativePrompt: result.negativePrompt,
        mode,
        modelFormat,
        language,
        analysis: result.analysis,
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to generate prompt. Please try again.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col xl:flex-row gap-6 items-stretch">
        <div className="flex-1 min-w-0 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Column: Image Upload / Preview */}
          <div className="lg:col-span-6 flex flex-col min-w-0">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                loadFiles(e.target.files);
              }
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
              if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                loadFiles(e.dataTransfer.files);
              }
            }}
            className={`flex-1 flex flex-col rounded-xl border transition-colors bg-white dark:bg-[#12121B] overflow-hidden ${
              isDragging
                ? 'border-violet-600 bg-violet-50/40 dark:bg-violet-950/20 border-dashed'
                : 'border-slate-200 dark:border-[#252536]'
            }`}
          >
            {imageDataUrl ? (
              <div className="flex flex-col h-full">
                <div className="px-4 py-3 border-b border-slate-200/80 dark:border-[#232334] flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#111118] dark:text-white truncate">
                      {fileName || 'Uploaded image'}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Ready for visual analysis · {mimeType.replace('image/', '').toUpperCase()}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1 h-8 px-2.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#2A2A3D] text-slate-700 dark:text-slate-200 hover:border-violet-500 transition-colors cursor-pointer"
                    >
                      <Replace className="w-3.5 h-3.5" />
                      Replace
                    </button>
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      aria-label="Remove uploaded image"
                      className="inline-flex items-center gap-1 h-8 px-2.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#2A2A3D] text-red-600 dark:text-red-400 hover:border-red-400 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  </div>
                </div>

                <div className="flex-1 p-4 flex items-center justify-center bg-[#F4F4F9] dark:bg-[#0B0B11] min-h-[280px]">
                  <img
                    src={imageDataUrl}
                    alt={fileName || 'Uploaded image preview'}
                    referrerPolicy="no-referrer"
                    className="max-h-[380px] w-auto max-w-full rounded-lg object-contain shadow-sm"
                  />
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-8 text-center min-h-[340px]">
                <div className="w-12 h-12 rounded-xl bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-400 flex items-center justify-center mb-4">
                  <Upload className="w-6 h-6" />
                </div>
                <h3 className="font-display text-lg font-semibold text-[#111118] dark:text-white">
                  Upload, drop, or paste an image
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 max-w-sm">
                  Supports PNG, JPG, JPEG, and WEBP up to 15 MB. Drop multiple files at once to open Batch mode.
                </p>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 h-10 px-5 text-sm font-semibold rounded-lg bg-violet-700 hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-500 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <ImageIcon className="w-4 h-4" />
                    Choose Image
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowUrlBar((prev) => !prev)}
                    className="inline-flex items-center gap-2 h-10 px-4 text-sm font-medium rounded-lg border border-slate-200 dark:border-[#2A2A3D] bg-white dark:bg-[#161622] text-slate-700 dark:text-slate-200 hover:border-violet-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Link2 className="w-4 h-4" />
                    Image URL
                  </button>
                </div>

                <p className="mt-4 inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <ClipboardPaste className="w-3.5 h-3.5" />
                  Tip: Press Ctrl+V anywhere to paste an image directly from your clipboard
                </p>

                {showUrlBar && (
                  <form
                    onSubmit={handleUrlSubmit}
                    className="mt-4 w-full max-w-md flex flex-col sm:flex-row gap-2"
                  >
                    <label htmlFor="image-url-input" className="sr-only">
                      Public image URL
                    </label>
                    <input
                      id="image-url-input"
                      type="url"
                      required
                      value={urlInput}
                      onChange={(e) => setUrlInput(e.target.value)}
                      placeholder="https://example.com/photo.jpg"
                      className="flex-1 h-10 px-3 text-sm rounded-lg border border-slate-200 dark:border-[#2A2A3D] bg-[#FAFAFC] dark:bg-[#0D0D14] text-[#111118] dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-600"
                    />
                    <button
                      type="submit"
                      disabled={isLoadingUrl}
                      className="h-10 px-4 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {isLoadingUrl ? 'Loading...' : 'Load URL'}
                    </button>
                  </form>
                )}

                {/* Quick sample images */}
                <div className="mt-6 pt-5 border-t border-slate-200/80 dark:border-[#232334] w-full">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-3">
                    Or try a sample image instantly
                  </p>
                  <div className="grid grid-cols-4 gap-2">
                    {SAMPLE_STUDIO_IMAGES.map((sample) => (
                      <button
                        key={sample.id}
                        type="button"
                        onClick={() => handleLoadSample(sample.url, sample.label)}
                        className="group relative rounded-lg overflow-hidden border border-slate-200 dark:border-[#2A2A3D] hover:border-violet-500 transition-colors aspect-[4/3] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600"
                        title={`Load sample: ${sample.label}`}
                      >
                        <img
                          src={sample.url}
                          alt={sample.label}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                        />
                        <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent px-1.5 py-1 text-[10px] font-medium text-white truncate text-left">
                          {sample.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Configuration Controls */}
        <div className="lg:col-span-6 flex flex-col justify-between min-w-0 rounded-xl border border-slate-200 dark:border-[#252536] bg-white dark:bg-[#12121B] p-5 sm:p-6 space-y-5">
          <div className="space-y-5 min-w-0">
            <div>
              <h3 className="font-display text-base font-semibold text-[#111118] dark:text-white">
                Prompt Settings
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Choose the generation mode, target prompt formatting, and output language.
              </p>
            </div>

            {/* Target Model Prompt Format */}
            <div className="space-y-2 min-w-0">
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Prompt Format Style
              </span>
              <div className="grid grid-cols-1 min-[420px]:grid-cols-2 sm:grid-cols-3 xl:grid-cols-2 2xl:grid-cols-3 gap-2">
                {MODEL_FORMATS.map((fmt) => {
                  const active = modelFormat === fmt.id;
                  return (
                    <button
                      key={fmt.id}
                      type="button"
                      onClick={() => setModelFormat(fmt.id)}
                      className={`min-w-0 w-full px-3 py-2 text-xs font-medium rounded-lg border text-left transition-colors truncate cursor-pointer ${
                        active
                          ? 'border-violet-600 bg-violet-50 dark:bg-violet-950/50 text-violet-800 dark:text-violet-200'
                          : 'border-slate-200 dark:border-[#2A2A3D] bg-[#FAFAFC] dark:bg-[#161622] text-slate-700 dark:text-slate-300 hover:border-violet-400'
                      }`}
                      title={fmt.hint}
                    >
                      {fmt.label}
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {MODEL_FORMATS.find((f) => f.id === modelFormat)?.hint}
              </p>
            </div>

            {/* Generation Mode */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5 min-w-0">
                <label
                  htmlFor="generation-mode-select"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Generation Mode (10 Modes)
                </label>
                <select
                  id="generation-mode-select"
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
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {GENERATION_MODES.find((m) => m.id === mode)?.description}
                </p>
              </div>

              <div className="space-y-1.5 min-w-0">
                <label
                  htmlFor="workspace-language-select"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Output Language
                </label>
                <select
                  id="workspace-language-select"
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
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Both the generated prompt and visual breakdown follow this language.
                </p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200/80 dark:border-[#232334] space-y-3">
            {errorMsg && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3.5 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 text-sm text-red-800 dark:text-red-200"
              >
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleGenerate}
              disabled={!imageBase64 || isGenerating}
              className="w-full h-12 px-6 rounded-lg bg-violet-700 hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-500 disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500 dark:disabled:text-slate-500 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Analyzing visual details with Gemini AI...
                </>
              ) : (
                'Generate Prompt from Image'
              )}
            </button>

            <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center">
              100% Free · Analyzes subject, lighting, camera, textures, and composition strictly from your image
            </p>
          </div>
        </div>
        </div>

        {/* 2nd Ad (160x600): Positioned alongside Generation Mode (10 Modes) settings */}
        <aside
          aria-label="Advertisement near Generation Modes"
          className="xl:w-[184px] shrink-0 flex flex-col items-center justify-center rounded-xl border border-slate-200 dark:border-[#252536] bg-white dark:bg-[#12121B] p-3"
        >
          <AdUnit
            adKey="2edce704bf3c04a387cd1e1be49efcd5"
            width={160}
            height={600}
            title="Advertisement near Generation Modes"
          />
        </aside>
      </div>

      {/* Loading Skeleton */}
      {isGenerating && !prompt && (
        <div className="rounded-xl border border-slate-200 dark:border-[#252536] bg-white dark:bg-[#12121B] p-6 space-y-4 animate-pulse">
          <div className="h-4 w-44 rounded bg-slate-200 dark:bg-[#232334]" />
          <div className="space-y-2.5">
            <div className="h-3.5 w-full rounded bg-slate-100 dark:bg-[#1C1C2B]" />
            <div className="h-3.5 w-11/12 rounded bg-slate-100 dark:bg-[#1C1C2B]" />
            <div className="h-3.5 w-4/5 rounded bg-slate-100 dark:bg-[#1C1C2B]" />
          </div>
        </div>
      )}

      {/* Result & Customization Panel */}
      {prompt && (
        <PromptResultPanel
          prompt={prompt}
          negativePrompt={negativePrompt}
          mode={mode}
          modelFormat={modelFormat}
          language={language}
          analysis={analysis}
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
