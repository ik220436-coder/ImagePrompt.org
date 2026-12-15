import React, { useEffect, useRef, useState } from 'react';
import {
  Columns2,
  Maximize2,
  RotateCcw,
  SlidersHorizontal,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { fileToDataUrl, isSupportedImageFile } from '../lib/api';
import { STUDIO_ASSETS } from '../data/inspirationData';

export const ImageComparisonWorkspace: React.FC = () => {
  const [originalImg, setOriginalImg] = useState<string | null>(null);
  const [generatedImg, setGeneratedImg] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'slider' | 'side-by-side'>('slider');
  const [sliderPos, setSliderPos] = useState<number>(50);
  const [zoom, setZoom] = useState<number>(100);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const origInputRef = useRef<HTMLInputElement>(null);
  const genInputRef = useRef<HTMLInputElement>(null);
  const sliderContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isFullscreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFullscreen]);

  const handleFilePick = async (file: File | undefined, slot: 'original' | 'generated') => {
    if (!file) return;
    if (!isSupportedImageFile(file)) {
      setErrorMsg('Please select a PNG, JPG, JPEG, or WEBP image file.');
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setErrorMsg('Image exceeds 15 MB. Please upload a smaller image.');
      return;
    }
    setErrorMsg('');
    try {
      const parsed = await fileToDataUrl(file);
      if (slot === 'original') setOriginalImg(parsed.dataUrl);
      else setGeneratedImg(parsed.dataUrl);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to read image.');
    }
  };

  const handleLoadDemoPair = () => {
    setErrorMsg('');
    setOriginalImg(STUDIO_ASSETS.nordic);
    setGeneratedImg(STUDIO_ASSETS.kyoto);
    setSliderPos(50);
    setZoom(100);
  };

  const updateSliderFromClientX = (clientX: number) => {
    const rect = sliderContainerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSliderPos(Math.max(0, Math.min(100, pct)));
  };

  const renderComparisonStage = (fullscreenMode = false) => {
    if (!originalImg || !generatedImg) return null;

    if (viewMode === 'side-by-side') {
      return (
        <div
          className={`grid grid-cols-1 md:grid-cols-2 gap-4 ${
            fullscreenMode ? 'h-full overflow-auto p-4' : ''
          }`}
        >
          <figure className="rounded-xl border border-slate-200 dark:border-[#252536] bg-[#F4F4F9] dark:bg-[#0D0D14] overflow-hidden">
            <figcaption className="px-4 py-2.5 border-b border-slate-200/80 dark:border-[#232334] text-xs font-semibold text-slate-600 dark:text-slate-300">
              Original Reference Image
            </figcaption>
            <div className="overflow-auto max-h-[520px] flex items-center justify-center p-3">
              <img
                src={originalImg}
                alt="Original reference image"
                referrerPolicy="no-referrer"
                style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'center center' }}
                className="max-w-full max-h-[460px] object-contain transition-transform duration-150"
              />
            </div>
          </figure>

          <figure className="rounded-xl border border-slate-200 dark:border-[#252536] bg-[#F4F4F9] dark:bg-[#0D0D14] overflow-hidden">
            <figcaption className="px-4 py-2.5 border-b border-slate-200/80 dark:border-[#232334] text-xs font-semibold text-violet-700 dark:text-violet-300">
              AI-Generated Comparison Image
            </figcaption>
            <div className="overflow-auto max-h-[520px] flex items-center justify-center p-3">
              <img
                src={generatedImg}
                alt="Uploaded AI-generated comparison image"
                referrerPolicy="no-referrer"
                style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'center center' }}
                className="max-w-full max-h-[460px] object-contain transition-transform duration-150"
              />
            </div>
          </figure>
        </div>
      );
    }

    return (
      <div className="space-y-3">
        <div
          ref={sliderContainerRef}
          onPointerMove={(e) => {
            if (e.buttons === 1) updateSliderFromClientX(e.clientX);
          }}
          onPointerDown={(e) => {
            (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
            updateSliderFromClientX(e.clientX);
          }}
          className={`relative w-full overflow-hidden rounded-xl border border-slate-200 dark:border-[#252536] bg-[#0D0D14] select-none touch-none cursor-ew-resize ${
            fullscreenMode ? 'h-[76vh]' : 'aspect-[16/10] max-h-[540px]'
          }`}
        >
          {/* After / AI-Generated layer */}
          <img
            src={generatedImg}
            alt="AI-generated comparison image"
            referrerPolicy="no-referrer"
            draggable={false}
            style={{ transform: `scale(${zoom / 100})` }}
            className="absolute inset-0 w-full h-full object-contain transition-transform duration-100"
          />

          {/* Before / Original clipped layer */}
          <div
            className="absolute inset-0 overflow-hidden"
            style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
          >
            <img
              src={originalImg}
              alt="Original reference image"
              referrerPolicy="no-referrer"
              draggable={false}
              style={{ transform: `scale(${zoom / 100})` }}
              className="absolute inset-0 w-full h-full object-contain transition-transform duration-100"
            />
          </div>

          {/* Labels */}
          <div className="absolute top-3 left-3 px-2.5 py-1 rounded bg-black/70 text-white text-xs font-medium pointer-events-none">
            Original
          </div>
          <div className="absolute top-3 right-3 px-2.5 py-1 rounded bg-violet-700/90 text-white text-xs font-medium pointer-events-none">
            AI-Generated
          </div>

          {/* Vertical Divider Line & Handle */}
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-white shadow-md pointer-events-none"
            style={{ left: `${sliderPos}%` }}
          >
            <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-9 h-9 rounded-full bg-white text-slate-900 shadow-lg flex items-center justify-center border border-slate-200">
              <SlidersHorizontal className="w-4 h-4" />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-500 dark:text-slate-400">Original</span>
          <label htmlFor="comparison-range-slider" className="sr-only">
            Before and after comparison position
          </label>
          <input
            id="comparison-range-slider"
            type="range"
            min={0}
            max={100}
            value={Math.round(sliderPos)}
            onChange={(e) => setSliderPos(Number(e.target.value))}
            className="flex-1 accent-violet-600 cursor-pointer"
          />
          <span className="text-xs text-slate-500 dark:text-slate-400">AI-Generated</span>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 dark:border-[#252536] bg-white dark:bg-[#12121B] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-semibold text-[#111118] dark:text-white">
              Visual Prompt Comparison Tool
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Upload your original image and an AI-generated result from your preferred image generator to inspect accuracy side-by-side or with an interactive slider.
            </p>
          </div>
          <button
            type="button"
            onClick={handleLoadDemoPair}
            className="h-9 px-3.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#2A2A3D] text-violet-700 dark:text-violet-400 hover:border-violet-500 whitespace-nowrap shrink-0 cursor-pointer self-start"
          >
            Load Sample Pair
          </button>
        </div>

        {/* Two Upload Slots */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-lg border border-slate-200 dark:border-[#2A2A3D] bg-[#FAFAFC] dark:bg-[#0D0D14] p-4 flex items-center justify-between gap-3">
            <input
              ref={origInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => {
                handleFilePick(e.target.files?.[0], 'original');
                e.target.value = '';
              }}
            />
            <div className="flex items-center gap-3 min-w-0">
              {originalImg ? (
                <img
                  src={originalImg}
                  alt="Original preview"
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 rounded-lg object-cover border border-slate-200 dark:border-[#2A2A3D] shrink-0"
                />
              ) : (
                <div className="w-14 h-14 rounded-lg bg-slate-200/70 dark:bg-[#1A1A28] flex items-center justify-center text-slate-500 shrink-0">
                  <Upload className="w-5 h-5" />
                </div>
              )}
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#111118] dark:text-white truncate">
                  1. Original Image
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {originalImg ? 'Loaded and ready' : 'Upload source photo or artwork'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => origInputRef.current?.click()}
              className="h-9 px-3.5 text-xs font-semibold rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {originalImg ? 'Replace' : 'Upload'}
            </button>
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-[#2A2A3D] bg-[#FAFAFC] dark:bg-[#0D0D14] p-4 flex items-center justify-between gap-3">
            <input
              ref={genInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={(e) => {
                handleFilePick(e.target.files?.[0], 'generated');
                e.target.value = '';
              }}
            />
            <div className="flex items-center gap-3 min-w-0">
              {generatedImg ? (
                <img
                  src={generatedImg}
                  alt="AI-generated preview"
                  referrerPolicy="no-referrer"
                  className="w-14 h-14 rounded-lg object-cover border border-slate-200 dark:border-[#2A2A3D] shrink-0"
                />
              ) : (
                <div className="w-14 h-14 rounded-lg bg-violet-100 dark:bg-violet-950/60 flex items-center justify-center text-violet-700 dark:text-violet-400 shrink-0">
                  <Upload className="w-5 h-5" />
                </div>
              )}
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#111118] dark:text-white truncate">
                  2. AI-Generated Image
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {generatedImg ? 'Loaded and ready' : 'Upload the image you generated'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => genInputRef.current?.click()}
              className="h-9 px-3.5 text-xs font-semibold rounded-lg bg-violet-700 hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-500 text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              {generatedImg ? 'Replace' : 'Upload'}
            </button>
          </div>
        </div>

        {errorMsg && (
          <p className="text-sm text-red-600 dark:text-red-400">{errorMsg}</p>
        )}

        {/* Toolbar when both images exist */}
        {originalImg && generatedImg && (
          <div className="pt-4 border-t border-slate-200/80 dark:border-[#232334] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-[#191926]">
                <button
                  type="button"
                  onClick={() => setViewMode('slider')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    viewMode === 'slider'
                      ? 'bg-white dark:bg-[#252538] text-[#111118] dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-[#111118] dark:hover:text-white'
                  }`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  Before / After Slider
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('side-by-side')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    viewMode === 'side-by-side'
                      ? 'bg-white dark:bg-[#252538] text-[#111118] dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-[#111118] dark:hover:text-white'
                  }`}
                >
                  <Columns2 className="w-3.5 h-3.5" />
                  Side by Side
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(50, z - 25))}
                  aria-label="Zoom out"
                  className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-[#2A2A3D] text-slate-700 dark:text-slate-200 hover:border-violet-500 cursor-pointer"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300 w-11 text-center">
                  {zoom}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(250, z + 25))}
                  aria-label="Zoom in"
                  className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-[#2A2A3D] text-slate-700 dark:text-slate-200 hover:border-violet-500 cursor-pointer"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setZoom(100);
                    setSliderPos(50);
                  }}
                  aria-label="Reset zoom and slider"
                  className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-[#2A2A3D] text-slate-700 dark:text-slate-200 hover:border-violet-500 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsFullscreen(true)}
                  className="inline-flex items-center gap-1.5 h-8 px-3 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#2A2A3D] text-slate-700 dark:text-slate-200 hover:border-violet-500 cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  Full Screen
                </button>
              </div>
            </div>

            {renderComparisonStage(false)}
          </div>
        )}
      </div>

      {/* Fullscreen Comparison Modal */}
      {isFullscreen && originalImg && generatedImg && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Full screen image comparison"
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex flex-col p-4 sm:p-6"
        >
          <div className="flex items-center justify-between gap-4 pb-4 text-white">
            <div className="flex items-center gap-3">
              <h4 className="font-display text-base font-semibold">Full-Screen Comparison</h4>
              <span className="text-xs text-slate-400 tabular-nums">Zoom {zoom}%</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(50, z - 25))}
                className="h-9 px-3 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium cursor-pointer"
              >
                -
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(250, z + 25))}
                className="h-9 px-3 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium cursor-pointer"
              >
                +
              </button>
              <button
                type="button"
                onClick={() => setIsFullscreen(false)}
                aria-label="Close full screen comparison"
                className="h-9 w-9 inline-flex items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
          <div className="flex-1 min-h-0">{renderComparisonStage(true)}</div>
        </div>
      )}
    </div>
  );
};
