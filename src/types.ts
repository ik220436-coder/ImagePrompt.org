export type PageId =
  | 'home'
  | 'image-to-prompt'
  | 'text-to-prompt'
  | 'inspiration'
  | 'tutorials'
  | 'free-features'
  | 'feedback'
  | 'privacy-policy'
  | 'terms'
  | 'contact';

export type StudioSubTab = 'single' | 'batch' | 'text' | 'compare' | 'history';

export type GenerationMode =
  | 'general'
  | 'structured'
  | 'graphic-design'
  | 'json'
  | 'detailed'
  | 'photography'
  | 'cinematic'
  | 'realistic'
  | 'anime'
  | 'illustration';

export type ModelFormat =
  | 'general'
  | 'structured'
  | 'graphic-design'
  | 'json'
  | 'flux'
  | 'midjourney'
  | 'stable-diffusion';

export type PromptLanguage =
  | 'English'
  | 'Hindi'
  | 'Spanish'
  | 'French'
  | 'German'
  | 'Japanese'
  | 'Chinese'
  | 'Arabic'
  | 'Portuguese'
  | 'Automatic';

export type CustomizeAction =
  | 'shorter'
  | 'detailed'
  | 'improve'
  | 'style'
  | 'lighting'
  | 'camera'
  | 'composition'
  | 'regenerate';

export interface VisualAnalysis {
  mainSubject: string;
  characters: string;
  objects: string;
  background: string;
  environment: string;
  lighting: string;
  cameraAngle: string;
  composition: string;
  colors: string;
  textures: string;
  clothing: string;
  facialExpressions: string;
  artStyle: string;
  mood: string;
  atmosphere: string;
  imageQuality: string;
  importantDetails: string;
}

export interface PromptResult {
  prompt: string;
  negativePrompt: string;
  language: string;
  mode: GenerationMode;
  modelFormat: ModelFormat;
  analysis?: VisualAnalysis;
  structuredJson?: Record<string, unknown>;
}

export interface HistoryRecord {
  id: string;
  createdAt: number;
  kind: 'image' | 'text' | 'batch';
  title: string;
  imageDataUrl?: string;
  sourceText?: string;
  prompt: string;
  negativePrompt?: string;
  mode: GenerationMode;
  modelFormat: ModelFormat;
  language: PromptLanguage;
  analysis?: VisualAnalysis;
}

export const GENERATION_MODES: { id: GenerationMode; label: string; description: string }[] = [
  { id: 'general', label: 'General Image Prompt', description: 'Balanced, versatile description for any generator' },
  { id: 'structured', label: 'Structured Prompt', description: 'Organized labeled sections for subject, lighting, and style' },
  { id: 'graphic-design', label: 'Graphic Design Prompt', description: 'Layout hierarchy, typography cues, vector and print cues' },
  { id: 'json', label: 'JSON Prompt', description: 'Clean machine-readable JSON schema for automated workflows' },
  { id: 'detailed', label: 'Detailed Image Prompt', description: 'Exhaustive visual breakdown with micro-textures and depth' },
  { id: 'photography', label: 'Photography Prompt', description: 'Lens focal length, aperture, film stock, and lighting setup' },
  { id: 'cinematic', label: 'Cinematic Prompt', description: 'Anamorphic framing, color grading, and narrative staging' },
  { id: 'realistic', label: 'Realistic Image Prompt', description: 'True-to-life optical fidelity, natural skin and material detail' },
  { id: 'anime', label: 'Anime Prompt', description: 'Cel shading, line art weight, and Japanese animation aesthetics' },
  { id: 'illustration', label: 'Illustration Prompt', description: 'Medium, brushwork, ink linework, and painterly composition' },
];

export const MODEL_FORMATS: { id: ModelFormat; label: string; hint: string }[] = [
  { id: 'general', label: 'General Image Prompt', hint: 'Natural prose prompt compatible with any model' },
  { id: 'structured', label: 'Structured Prompt', hint: 'Sectioned breakdown (Subject, Scene, Lighting, Style)' },
  { id: 'graphic-design', label: 'Graphic Design', hint: 'Design-focused composition, color system & finish' },
  { id: 'json', label: 'JSON', hint: 'Formatted JSON object with visual keys and values' },
  { id: 'flux', label: 'Flux', hint: 'Rich natural-language syntax tailored for Flux models' },
  { id: 'midjourney', label: 'Midjourney', hint: 'Concise comma-separated phrasing with --ar and --style cues' },
  { id: 'stable-diffusion', label: 'Stable Diffusion', hint: 'Weighted descriptor tags with positive & negative prompts' },
];

export const PROMPT_LANGUAGES: { id: PromptLanguage; label: string; native: string }[] = [
  { id: 'English', label: 'English', native: 'English' },
  { id: 'Hindi', label: 'Hindi', native: 'हिन्दी' },
  { id: 'Spanish', label: 'Spanish', native: 'Español' },
  { id: 'French', label: 'French', native: 'Français' },
  { id: 'German', label: 'German', native: 'Deutsch' },
  { id: 'Japanese', label: 'Japanese', native: '日本語' },
  { id: 'Chinese', label: 'Chinese', native: '中文' },
  { id: 'Arabic', label: 'Arabic', native: 'العربية' },
  { id: 'Portuguese', label: 'Portuguese', native: 'Português' },
  { id: 'Automatic', label: 'Automatic language', native: 'Auto-detect' },
];

export const TEXT_STYLES: string[] = [
  'Photorealistic',
  'Cinematic Film Still',
  'Editorial Portrait',
  'Studio Product Shot',
  'Anime & Cel-Shaded',
  'Painterly Concept Art',
  'Minimalist Graphic Design',
  'Architectural Photography',
  'Watercolor Illustration',
  '3D Isometric Render',
];

export const PAGE_ROUTES: Record<PageId, string> = {
  home: '/',
  'image-to-prompt': '/image-to-prompt',
  'text-to-prompt': '/text-to-prompt',
  inspiration: '/inspiration',
  tutorials: '/tutorials',
  'free-features': '/free-features',
  feedback: '/feedback',
  'privacy-policy': '/privacy-policy',
  terms: '/terms',
  contact: '/contact',
};

export const ROUTE_TO_PAGE: Record<string, PageId> = Object.fromEntries(
  Object.entries(PAGE_ROUTES).map(([k, v]) => [v, k as PageId])
) as Record<string, PageId>;
