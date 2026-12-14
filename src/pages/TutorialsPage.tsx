import React, { useState } from 'react';
import { ArrowRight, Check, Copy } from 'lucide-react';
import { PageId, StudioSubTab } from '../types';

interface TutorialsPageProps {
  onNavigate: (page: PageId, subTab?: StudioSubTab) => void;
}

interface TutorialItem {
  id: string;
  number: string;
  title: string;
  summary: string;
  steps: string[];
  exampleLabel: string;
  exampleCode: string;
  actionLabel: string;
  targetPage: PageId;
  targetTab: StudioSubTab;
}

const TUTORIALS: TutorialItem[] = [
  {
    id: 'upload-image',
    number: '01.',
    title: 'How to Upload an Image',
    summary:
      'ImagePrompt.org supports four fast input methods for PNG, JPG, JPEG, and WEBP images up to 15 MB.',
    steps: [
      'Click "Choose Image" to pick one or multiple files directly from your phone, tablet, or computer.',
      'Drag and drop an image directly onto the workspace panel. Dropping more than one file automatically opens Batch Image to Prompt.',
      'Copy any screenshot or photo to your clipboard and press Ctrl+V (or Cmd+V on Mac) anywhere inside the Image to Prompt workspace.',
      'Click "Image URL" to paste a public https:// image link and load it safely into the preview pane before generating.',
    ],
    exampleLabel: 'Supported Input Formats',
    exampleCode: 'PNG · JPG · JPEG · WEBP (up to 15 MB per file)\nShortcuts: Ctrl+V / Cmd+V for instant clipboard paste',
    actionLabel: 'Open Image Uploader',
    targetPage: 'image-to-prompt',
    targetTab: 'single',
  },
  {
    id: 'generate-prompts',
    number: '02.',
    title: 'How to Generate Prompts from Images',
    summary:
      'Once your image preview appears, pick your generation mode, target prompt format, and output language.',
    steps: [
      'Select one of the 10 Generation Modes (such as Photography, Cinematic, Anime, Detailed, or Graphic Design) matching your goal.',
      'Pick one of the 7 Prompt Format Styles (General, Structured, Graphic Design, JSON, Flux, Midjourney, or Stable Diffusion).',
      'Choose your preferred output language—including English, Hindi, Spanish, French, German, Japanese, Chinese, Arabic, Portuguese, or Automatic.',
      'Click "Generate Prompt from Image". Gemini AI inspects only what is genuinely present in your image and returns both a ready-to-use prompt and a 17-point Visual Analysis.',
    ],
    exampleLabel: 'Example Output Breakdown',
    exampleCode:
      'Prompt: Ready to copy or edit directly\nNegative Prompt: Artifacts to exclude\nVisual Analysis: Subject, Lighting, Camera Angle, Composition, Colors, Textures, Mood, Atmosphere',
    actionLabel: 'Try Image to Prompt',
    targetPage: 'image-to-prompt',
    targetTab: 'single',
  },
  {
    id: 'structured-prompt',
    number: '03.',
    title: 'How to Use Structured Prompt',
    summary:
      'Structured Prompts organize visual observations into labeled lines so you can swap individual variables without rewriting an entire paragraph.',
    steps: [
      'Set Generation Mode or Prompt Format to "Structured Prompt".',
      'Generate your prompt and review each labeled line: Subject, Setting, Composition & Camera, Lighting & Color Palette, Textures, and Style.',
      'Edit a single field—for example, change only the Lighting line from "overcast noon" to "golden hour side light"—while keeping every other attribute locked.',
    ],
    exampleLabel: 'Structured Prompt Template',
    exampleCode:
      'Subject: Hand-thrown speckled stoneware teapot on an oak workbench\nComposition: Three-quarter eye-level close-up with shallow background blur\nLighting: Soft north-facing window light from camera left\nTextures: Unfired clay grain, raw linen cloth, weathered timber\nStyle: Natural editorial studio photography',
    actionLabel: 'Generate a Structured Prompt',
    targetPage: 'image-to-prompt',
    targetTab: 'single',
  },
  {
    id: 'json-prompt',
    number: '04.',
    title: 'How to Use JSON Prompt',
    summary:
      'JSON Prompts output a strictly formatted JSON object ideal for prompt libraries, design systems, and automated creative pipelines.',
    steps: [
      'Select "JSON Prompt" as your Generation Mode or "JSON" as your Prompt Format.',
      'ImagePrompt.org returns pretty-printed JSON with consistent keys (subject, environment, composition, camera, lighting, palette, textures, style, mood).',
      'Click the "JSON" download button in the result header to save the prompt along with all 17 visual analysis fields as a clean .json file.',
    ],
    exampleLabel: 'JSON Prompt Sample',
    exampleCode: JSON.stringify(
      {
        subject: 'Minimalist brushed titanium mechanical watch on dark basalt stone',
        camera: 'Macro 90mm lens, sharp dial focus, subtle edge falloff',
        lighting: 'Directional studio rim light highlighting bezel chamfer',
        palette: ['slate grey', 'obsidian black', 'brushed silver'],
      },
      null,
      2
    ),
    actionLabel: 'Try JSON Prompt Mode',
    targetPage: 'image-to-prompt',
    targetTab: 'single',
  },
  {
    id: 'midjourney-format',
    number: '05.',
    title: 'How to Use Midjourney Formatting',
    summary:
      'Midjourney responds best to concise, front-loaded descriptive phrases paired with clean aspect-ratio and version flags.',
    steps: [
      'Select "Midjourney" under Prompt Format Style.',
      'ImagePrompt.org formats your visual analysis into crisp comma-separated phrases prioritized by subject importance and appends suitable flags like --ar and --v 6.1.',
      'Note: ImagePrompt.org formats prompt syntax for Midjourney; copy the resulting text and paste it into your Midjourney workspace.',
    ],
    exampleLabel: 'Midjourney Formatted Prompt',
    exampleCode:
      'minimalist Nordic concrete and charred cedar pavilion cantilevered over misty fjord at dawn, mirror water reflection, soft pastel morning sky, rectilinear architectural photography, 24mm tilt-shift lens --ar 4:3 --v 6.1',
    actionLabel: 'Format for Midjourney',
    targetPage: 'image-to-prompt',
    targetTab: 'single',
  },
  {
    id: 'flux-format',
    number: '06.',
    title: 'How to Use Flux Formatting',
    summary:
      'Flux models excel with natural, grammatically complete sentences that specify spatial placement, lighting physics, and material textures.',
    steps: [
      'Choose "Flux" under Prompt Format Style.',
      'Unlike tag-heavy prompts, Flux mode avoids keyword spam and midjourney flags, producing rich descriptive prose that explains where each element sits in the frame.',
      'Combine Flux format with Photography or Realistic mode for faithful natural lighting and sharp optical detail.',
    ],
    exampleLabel: 'Flux Formatted Prompt',
    exampleCode:
      'A natural medium-format portrait photograph of a ceramic artisan standing beside a sunlit workshop window, examining a glazed stoneware vase in both hands. Diffused morning daylight enters from the left, illuminating the weave of her oatmeal linen apron while rows of handmade pottery recede softly out of focus behind her.',
    actionLabel: 'Format for Flux',
    targetPage: 'image-to-prompt',
    targetTab: 'single',
  },
  {
    id: 'customize-prompts',
    number: '07.',
    title: 'How to Customize Prompts',
    summary:
      'Every generated prompt can be edited manually or refined immediately with Gemini AI customization controls.',
    steps: [
      'Edit any sentence directly inside the Generated Prompt editor.',
      'Use one-click actions: Make Shorter, More Detailed, Improve Prompt, or Regenerate.',
      'Open targeted controls—Artistic Style, Lighting, Camera Angle, or Composition—and choose a quick preset or enter your own custom direction.',
      'Copy the finished prompt or export it as TXT or JSON.',
    ],
    exampleLabel: 'Available AI Refinements',
    exampleCode:
      'Quick Actions: Make Shorter · More Detailed · Improve Prompt · Regenerate\nTargeted Controls: Artistic Style · Lighting · Camera Angle · Composition',
    actionLabel: 'Try Prompt Customization',
    targetPage: 'image-to-prompt',
    targetTab: 'single',
  },
  {
    id: 'text-to-prompt',
    number: '08.',
    title: 'How to Use Text to Prompt',
    summary:
      'When you do not have a reference image yet, start from a short written idea and let ImagePrompt.org engineer the full visual specification.',
    steps: [
      'Open the "Text to Prompt" tab in the Tools workspace.',
      'Type a brief concept—even a single sentence like "a ceramic espresso cup on marble in morning sunlight".',
      'Pick a Visual Style, Generation Mode, Prompt Format, and Output Language, then click "Generate Enhanced Prompt".',
      'Refine the output with the AI customization bar and copy or download your finished prompt.',
    ],
    exampleLabel: 'Input Idea -> Enhanced Prompt',
    exampleCode:
      'Basic Idea: "A quiet greenhouse at sunset"\nEnhanced: "Sunlit Victorian glass conservatory at golden hour, warm shafts of amber sunlight streaming across terracotta pots, trailing ivy, and misted iron arches, serene painterly anime illustration..."',
    actionLabel: 'Open Text to Prompt',
    targetPage: 'text-to-prompt',
    targetTab: 'text',
  },
];

export const TutorialsPage: React.FC<TutorialsPageProps> = ({ onNavigate }) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="space-y-2 max-w-2xl">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111118] dark:text-white">
          Tutorials & Prompt Engineering Guides
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
          Practical step-by-step guides to getting accurate, reproducible prompts on ImagePrompt.org.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sticky Table of Contents */}
        <aside className="lg:col-span-3 lg:sticky lg:top-24 rounded-xl border border-slate-200 dark:border-[#252536] bg-white dark:bg-[#12121B] p-5 space-y-3">
          <h2 className="font-display text-sm font-semibold text-[#111118] dark:text-white">
            Contents
          </h2>
          <nav aria-label="Tutorial sections" className="space-y-1.5">
            {TUTORIALS.map((t) => (
              <a
                key={t.id}
                href={`#${t.id}`}
                className="block py-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400 hover:text-violet-700 dark:hover:text-violet-400 transition-colors"
              >
                <span className="font-mono text-xs text-slate-400 dark:text-slate-500 mr-1.5">
                  {t.number}
                </span>
                {t.title}
              </a>
            ))}
          </nav>
        </aside>

        {/* Guide Cards */}
        <div className="lg:col-span-9 space-y-6">
          {TUTORIALS.map((t) => (
            <section
              key={t.id}
              id={t.id}
              className="scroll-mt-24 rounded-xl border border-slate-200 dark:border-[#252536] bg-white dark:bg-[#12121B] p-6 space-y-5"
            >
              <div className="space-y-1.5">
                <h2 className="font-display text-xl font-bold text-[#111118] dark:text-white">
                  <span className="text-violet-700 dark:text-violet-400 mr-2">{t.number}</span>
                  {t.title}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {t.summary}
                </p>
              </div>

              <ol className="space-y-2.5 list-decimal list-inside text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {t.steps.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>

              <div className="rounded-lg border border-slate-200 dark:border-[#252536] bg-[#FAFAFC] dark:bg-[#0D0D14] overflow-hidden">
                <div className="px-4 py-2 border-b border-slate-200/80 dark:border-[#232334] flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {t.exampleLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(t.id, t.exampleCode)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-violet-700 dark:text-violet-400 hover:underline cursor-pointer"
                  >
                    {copiedId === t.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedId === t.id ? 'Copied' : 'Copy Example'}
                  </button>
                </div>
                <pre className="p-4 text-xs font-mono text-slate-700 dark:text-slate-200 whitespace-pre-wrap leading-relaxed overflow-x-auto">
                  {t.exampleCode}
                </pre>
              </div>

              <button
                type="button"
                onClick={() => onNavigate(t.targetPage, t.targetTab)}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-violet-700 dark:text-violet-400 hover:underline cursor-pointer"
              >
                {t.actionLabel}
                <ArrowRight className="w-4 h-4" />
              </button>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
};
