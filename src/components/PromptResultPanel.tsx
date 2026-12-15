import React, { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileJson,
  FileText,
  Loader2,
  RefreshCw,
  SlidersHorizontal,
  Wand2,
} from 'lucide-react';
import {
  CustomizeAction,
  GENERATION_MODES,
  GenerationMode,
  MODEL_FORMATS,
  ModelFormat,
  PromptLanguage,
  VisualAnalysis,
} from '../types';
import { customizePrompt, downloadTextFile } from '../lib/api';

interface PromptResultPanelProps {
  prompt: string;
  negativePrompt: string;
  mode: GenerationMode;
  modelFormat: ModelFormat;
  language: PromptLanguage;
  analysis?: VisualAnalysis;
  onPromptChange: (newPrompt: string, newNegative?: string) => void;
  onError: (msg: string) => void;
}

const ANALYSIS_LABELS: { key: keyof VisualAnalysis; label: string }[] = [
  { key: 'mainSubject', label: 'Main Subject' },
  { key: 'characters', label: 'Characters' },
  { key: 'objects', label: 'Objects' },
  { key: 'background', label: 'Background' },
  { key: 'environment', label: 'Environment' },
  { key: 'lighting', label: 'Lighting' },
  { key: 'cameraAngle', label: 'Camera Angle' },
  { key: 'composition', label: 'Composition' },
  { key: 'colors', label: 'Colors' },
  { key: 'textures', label: 'Textures' },
  { key: 'clothing', label: 'Clothing' },
  { key: 'facialExpressions', label: 'Facial Expressions' },
  { key: 'artStyle', label: 'Art Style' },
  { key: 'mood', label: 'Mood' },
  { key: 'atmosphere', label: 'Atmosphere' },
  { key: 'imageQuality', label: 'Image Quality' },
  { key: 'importantDetails', label: 'Important Visual Details' },
];

const QUICK_CUSTOMIZE_ACTIONS: { id: CustomizeAction; label: string }[] = [
  { id: 'shorter', label: 'Make Shorter' },
  { id: 'detailed', label: 'More Detailed' },
  { id: 'improve', label: 'Improve Prompt' },
  { id: 'regenerate', label: 'Regenerate' },
];

const TARGETED_CUSTOMIZE_ACTIONS: {
  id: CustomizeAction;
  label: string;
  placeholder: string;
  presets: string[];
}[] = [
  {
    id: 'style',
    label: 'Artistic Style',
    placeholder: 'e.g. Studio Ghibli watercolor, brutalist editorial photo, oil painting...',
    presets: ['35mm Film Photography', 'Painterly Concept Art', 'Minimalist Editorial', 'Cel-Shaded Anime'],
  },
  {
    id: 'lighting',
    label: 'Lighting',
    placeholder: 'e.g. Golden hour backlight, dramatic chiaroscuro, overcast softbox...',
    presets: ['Golden Hour Side Light', 'Soft Diffused Daylight', 'Moody Rim Lighting', 'Blue Hour Practical Glow'],
  },
  {
    id: 'camera',
    label: 'Camera Angle',
    placeholder: 'e.g. Low-angle 24mm wide, 85mm shallow portrait, bird’s-eye isometric...',
    presets: ['Low-Angle 24mm Wide', '85mm Portrait f/1.8', 'Eye-Level 50mm Natural', 'Overhead Flat Lay'],
  },
  {
    id: 'composition',
    label: 'Composition',
    placeholder: 'e.g. Rule of thirds with foreground framing, symmetrical centered...',
    presets: ['Rule of Thirds Balance', 'Centered Architectural Symmetry', 'Leading Lines Depth', 'Negative Space Minimal'],
  },
];

export const PromptResultPanel: React.FC<PromptResultPanelProps> = ({
  prompt,
  negativePrompt,
  mode,
  modelFormat,
  language,
  analysis,
  onPromptChange,
  onError,
}) => {
  const [copied, setCopied] = useState(false);
  const [copiedNeg, setCopiedNeg] = useState(false);
  const [customizingAction, setCustomizingAction] = useState<CustomizeAction | null>(null);
  const [activeControl, setActiveControl] = useState<CustomizeAction | null>(null);
  const [customDetail, setCustomDetail] = useState('');
  const [showAnalysis, setShowAnalysis] = useState(true);

  const modeLabel = GENERATION_MODES.find((m) => m.id === mode)?.label ?? mode;
  const formatLabel = MODEL_FORMATS.find((f) => f.id === modelFormat)?.label ?? modelFormat;
  const isMono = mode === 'json' || modelFormat === 'json';

  const handleCopy = async (text: string, isNeg = false) => {
    try {
      await navigator.clipboard.writeText(text);
      if (isNeg) {
        setCopiedNeg(true);
        setTimeout(() => setCopiedNeg(false), 1800);
      } else {
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      }
    } catch {
      onError('Could not copy to clipboard. You can select and copy the text manually.');
    }
  };

  const handleDownloadTxt = () => {
    const sections = [
      `# ImagePrompt.org Generated Prompt`,
      `Mode: ${modeLabel}`,
      `Format: ${formatLabel}`,
      `Language: ${language}`,
      ``,
      `--- PROMPT ---`,
      prompt,
    ];
    if (negativePrompt) {
      sections.push(``, `--- NEGATIVE PROMPT ---`, negativePrompt);
    }
    if (analysis) {
      sections.push(``, `--- VISUAL ANALYSIS ---`);
      for (const item of ANALYSIS_LABELS) {
        sections.push(`${item.label}: ${analysis[item.key]}`);
      }
    }
    downloadTextFile(`imageprompt-${Date.now()}.txt`, sections.join('\n'));
  };

  const handleDownloadJson = () => {
    const payload = {
      source: 'ImagePrompt.org',
      generatedAt: new Date().toISOString(),
      mode,
      modelFormat,
      language,
      prompt,
      negativePrompt,
      analysis: analysis ?? null,
    };
    downloadTextFile(
      `imageprompt-${Date.now()}.json`,
      JSON.stringify(payload, null, 2),
      'application/json;charset=utf-8'
    );
  };

  const runCustomize = async (action: CustomizeAction, detailOverride?: string) => {
    if (!prompt.trim() || customizingAction) return;
    setCustomizingAction(action);
    onError('');
    try {
      const updated = await customizePrompt({
        currentPrompt: prompt,
        action,
        customDetail: detailOverride ?? customDetail,
        mode,
        modelFormat,
        language,
      });
      onPromptChange(updated.prompt, updated.negativePrompt || negativePrompt);
      if (activeControl === action) {
        setCustomDetail('');
      }
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Prompt customization failed.');
    } finally {
      setCustomizingAction(null);
    }
  };

  const activeTargeted = TARGETED_CUSTOMIZE_ACTIONS.find((t) => t.id === activeControl);

  return (
    <div className="space-y-6">
      {/* Main Prompt Card */}
      <div className="rounded-xl border border-slate-200 dark:border-[#252536] bg-white dark:bg-[#12121B] overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200/80 dark:border-[#232334] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-semibold text-[#111118] dark:text-white">
              Generated Prompt
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              {modeLabel} · {formatLabel} · {language} · {prompt.trim().split(/\s+/).filter(Boolean).length} words
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleCopy(prompt)}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 text-xs font-semibold rounded-lg bg-violet-700 hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-500 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy Prompt'}
            </button>
            <button
              type="button"
              onClick={handleDownloadTxt}
              className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#2A2A3D] bg-white dark:bg-[#161622] text-slate-700 dark:text-slate-200 hover:border-violet-400 dark:hover:border-violet-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              TXT
            </button>
            <button
              type="button"
              onClick={handleDownloadJson}
              className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#2A2A3D] bg-white dark:bg-[#161622] text-slate-700 dark:text-slate-200 hover:border-violet-400 dark:hover:border-violet-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileJson className="w-3.5 h-3.5" />
              JSON
            </button>
          </div>
        </div>

        <div className="p-5 space-y-4">
          <div className="relative">
            <label htmlFor="generated-prompt-editor" className="sr-only">
              Editable generated prompt
            </label>
            <textarea
              id="generated-prompt-editor"
              value={prompt}
              onChange={(e) => onPromptChange(e.target.value)}
              rows={isMono ? 11 : 7}
              className={`w-full rounded-lg border border-slate-200 dark:border-[#2A2A3D] bg-[#FAFAFC] dark:bg-[#0D0D14] p-4 text-sm leading-relaxed text-[#111118] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-600 resize-y ${
                isMono ? 'font-mono text-xs' : 'font-sans'
              }`}
              placeholder="Your generated prompt will appear here and can be edited directly..."
            />
            {customizingAction && (
              <div className="absolute inset-0 rounded-lg bg-white/75 dark:bg-[#0D0D14]/75 backdrop-blur-[2px] flex items-center justify-center gap-2 text-sm font-medium text-violet-700 dark:text-violet-300">
                <Loader2 className="w-4 h-4 animate-spin" />
                Refining prompt with Gemini AI...
              </div>
            )}
          </div>

          {negativePrompt && (
            <div className="pt-3 border-t border-slate-200/70 dark:border-[#232334] space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Negative Prompt
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(negativePrompt, true)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-violet-700 dark:text-violet-400 hover:underline cursor-pointer"
                >
                  {copiedNeg ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {copiedNeg ? 'Copied' : 'Copy'}
                </button>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-mono bg-[#FAFAFC] dark:bg-[#0D0D14] p-3 rounded-lg border border-slate-200/70 dark:border-[#232334]">
                {negativePrompt}
              </p>
            </div>
          )}

          {/* AI Prompt Customization Toolbar */}
          <div className="pt-4 border-t border-slate-200/80 dark:border-[#232334] space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
              <Wand2 className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400" />
              Customize with AI
            </div>

            <div className="flex flex-wrap gap-2">
              {QUICK_CUSTOMIZE_ACTIONS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  disabled={Boolean(customizingAction)}
                  onClick={() => runCustomize(item.id)}
                  className="inline-flex items-center gap-1.5 h-9 px-3 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#2A2A3D] bg-[#FAFAFC] dark:bg-[#161622] text-slate-700 dark:text-slate-200 hover:border-violet-500 hover:text-violet-700 dark:hover:text-violet-300 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {item.id === 'regenerate' && <RefreshCw className="w-3.5 h-3.5" />}
                  {item.label}
                </button>
              ))}

              <span className="hidden sm:inline-block w-px h-6 self-center bg-slate-200 dark:bg-[#2A2A3D] mx-0.5" />

              {TARGETED_CUSTOMIZE_ACTIONS.map((item) => {
                const isSelected = activeControl === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={Boolean(customizingAction)}
                    onClick={() => {
                      setActiveControl(isSelected ? null : item.id);
                      setCustomDetail('');
                    }}
                    className={`inline-flex items-center gap-1.5 h-9 px-3 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelected
                        ? 'border-violet-600 bg-violet-50 dark:bg-violet-950/50 text-violet-700 dark:text-violet-300'
                        : 'border-slate-200 dark:border-[#2A2A3D] bg-white dark:bg-[#12121B] text-slate-700 dark:text-slate-200 hover:border-violet-400'
                    }`}
                  >
                    <SlidersHorizontal className="w-3 h-3" />
                    {item.label}
                  </button>
                );
              })}
            </div>

            {activeTargeted && (
              <div className="p-4 rounded-lg bg-[#FAFAFC] dark:bg-[#0D0D14] border border-slate-200 dark:border-[#252536] space-y-3">
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={customDetail}
                    onChange={(e) => setCustomDetail(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        runCustomize(activeTargeted.id);
                      }
                    }}
                    placeholder={activeTargeted.placeholder}
                    className="flex-1 h-10 px-3 text-sm rounded-lg border border-slate-200 dark:border-[#2A2A3D] bg-white dark:bg-[#141420] text-[#111118] dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-600"
                  />
                  <button
                    type="button"
                    disabled={Boolean(customizingAction)}
                    onClick={() => runCustomize(activeTargeted.id)}
                    className="h-10 px-4 text-xs font-semibold rounded-lg bg-violet-700 hover:bg-violet-800 dark:bg-violet-600 dark:hover:bg-violet-500 text-white whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                  >
                    Apply {activeTargeted.label}
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-slate-500 dark:text-slate-400">Quick presets:</span>
                  {activeTargeted.presets.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      disabled={Boolean(customizingAction)}
                      onClick={() => {
                        setCustomDetail(preset);
                        runCustomize(activeTargeted.id, preset);
                      }}
                      className="text-violet-700 dark:text-violet-400 hover:underline font-medium cursor-pointer"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Detailed 17-Point Visual Analysis */}
      {analysis && (
        <div className="rounded-xl border border-slate-200 dark:border-[#252536] bg-white dark:bg-[#12121B]">
          <button
            type="button"
            onClick={() => setShowAnalysis((prev) => !prev)}
            className="w-full px-5 py-4 flex items-center justify-between text-left cursor-pointer"
          >
            <div>
              <h3 className="font-display text-base font-semibold text-[#111118] dark:text-white">
                Detailed Visual Analysis
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                17 observed visual attributes extracted directly from your image
              </p>
            </div>
            <span className="text-xs font-medium text-violet-700 dark:text-violet-400">
              {showAnalysis ? 'Hide Details' : 'Show Details'}
            </span>
          </button>

          {showAnalysis && (
            <div className="px-5 pb-5 border-t border-slate-200/80 dark:border-[#232334] pt-4">
              <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4">
                {ANALYSIS_LABELS.map((item) => (
                  <div
                    key={item.key}
                    className="pb-3 border-b border-slate-100 dark:border-[#1E1E2C] last:border-b-0"
                  >
                    <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {item.label}
                    </dt>
                    <dd className="text-sm text-[#111118] dark:text-slate-200 mt-1 leading-snug">
                      {analysis[item.key] || 'None visible'}
                    </dd>
                  </div>
                ))}
              </dl>
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-[#1E1E2C] flex justify-end">
                <button
                  type="button"
                  onClick={handleDownloadJson}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-violet-700 dark:text-violet-400 hover:underline cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export full analysis as JSON
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
