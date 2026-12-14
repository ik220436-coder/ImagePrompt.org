import 'dotenv/config';
import express, { Request, Response } from 'express';
import dns from 'dns/promises';
import net from 'net';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const FREE_TIER_MODEL = 'gemini-4-hydrogen';
const QUOTA_EXHAUSTED_MESSAGE =
  'Free AI generation limit temporarily reached. Please try again later.';

const ALLOWED_MIME_TYPES = new Set(['image/png', 'image/jpeg', 'image/jpg', 'image/webp']);

const VALID_MODES = new Set([
  'general',
  'structured',
  'graphic-design',
  'json',
  'detailed',
  'photography',
  'cinematic',
  'realistic',
  'anime',
  'illustration',
]);

const VALID_FORMATS = new Set([
  'general',
  'structured',
  'graphic-design',
  'json',
  'flux',
  'midjourney',
  'stable-diffusion',
]);

const VALID_LANGUAGES = new Set([
  'English',
  'Hindi',
  'Spanish',
  'French',
  'German',
  'Japanese',
  'Chinese',
  'Arabic',
  'Portuguese',
  'Automatic',
]);

const VALID_CUSTOMIZE_ACTIONS = new Set([
  'shorter',
  'detailed',
  'improve',
  'style',
  'lighting',
  'camera',
  'composition',
  'regenerate',
]);

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    const err = new Error(
      'Server Gemini API key is not configured. Set GEMINI_API_KEY in server environment secrets.'
    ) as Error & { statusCode?: number; code?: string };
    err.statusCode = 503;
    err.code = 'MISSING_API_KEY';
    throw err;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function classifyGeminiError(err: unknown): { status: number; message: string; code: string } {
  if (err && typeof err === 'object') {
    const anyErr = err as { status?: number; statusCode?: number; message?: string; code?: string };
    const msg = String(anyErr.message ?? '');
    const status = Number(anyErr.status || anyErr.statusCode || 0);

    if (anyErr.code === 'MISSING_API_KEY') {
      return {
        status: 503,
        code: 'MISSING_API_KEY',
        message:
          'Gemini API key is not configured on the server yet. Please configure GEMINI_API_KEY in the server environment secrets.',
      };
    }

    if (
      status === 429 ||
      msg.includes('RESOURCE_EXHAUSTED') ||
      msg.includes('429') ||
      /quota|rate\s*limit|too many requests/i.test(msg)
    ) {
      return {
        status: 429,
        code: 'QUOTA_EXHAUSTED',
        message: QUOTA_EXHAUSTED_MESSAGE,
      };
    }

    if (
      status === 401 ||
      status === 403 ||
      msg.includes('API_KEY_INVALID') ||
      msg.includes('PERMISSION_DENIED')
    ) {
      return {
        status: 403,
        code: 'API_KEY_INVALID',
        message:
          'The configured server Gemini API key was rejected. Please verify GEMINI_API_KEY in Settings > Secrets.',
      };
    }

    if (status === 400) {
      return {
        status: 400,
        code: 'BAD_REQUEST',
        message: 'Unable to process this input. Please check the image format or prompt text and try again.',
      };
    }
  }

  console.error('[ImagePrompt.org] Unexpected Gemini error:', err);
  return {
    status: 500,
    code: 'GENERATION_FAILED',
    message: 'AI prompt generation could not complete right now. Please try again shortly.',
  };
}

function parseGeminiJson<T = Record<string, unknown>>(rawText: string): T {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned) as T;
}

async function withTransientRetry<T>(operation: () => Promise<T>): Promise<T> {
  try {
    return await operation();
  } catch (err) {
    const anyErr = err as { status?: number; statusCode?: number; code?: string; message?: string };
    const status = Number(anyErr?.status || anyErr?.statusCode || 0);
    const msg = String(anyErr?.message ?? '');
    const isNonRetryable =
      anyErr?.code === 'MISSING_API_KEY' ||
      status === 400 ||
      status === 401 ||
      status === 403 ||
      status === 429 ||
      msg.includes('RESOURCE_EXHAUSTED') ||
      msg.includes('API_KEY_INVALID') ||
      msg.includes('PERMISSION_DENIED');
    if (isNonRetryable) {
      throw err;
    }
    await new Promise((r) => setTimeout(r, 700));
    return await operation();
  }
}

function formatInstructionsForModeAndModel(mode: string, modelFormat: string): string {
  const modeGuides: Record<string, string> = {
    general:
      'Write a clear, cohesive, high-accuracy general-purpose image generation prompt that captures every important visible visual element naturally.',
    structured:
      'Format the prompt into clearly labeled readable sections: Subject, Characters & Expression, Setting & Background, Composition & Camera, Lighting & Color Palette, Textures & Materials, Style & Mood.',
    'graphic-design':
      'Emphasize graphic design qualities actually visible: layout hierarchy, typography treatment, color harmony, negative space, vector/print finish, grid balance, and visual communication.',
    json:
      'Format the prompt string itself as a clean, valid, pretty-printed JSON object string containing keys: subjects, spatial_positions, clothing_and_accessories, small_details, environment_and_background, visible_text, composition_and_camera, lighting, palette, textures, style, and mood.',
    detailed:
      'Write an exhaustive, deeply descriptive prompt capturing all visible subjects, exact spatial positions, micro-details, small objects, clothing/accessories, foreground-to-background depth, visible text, textures, lighting, and reflections.',
    photography:
      'Describe the image in authentic photographic terms strictly grounded in what is visible: camera angle, perspective, framing, apparent depth of field, lighting direction and quality, shadows, tonal contrast, and surface textures—without assuming unverifiable camera brand or lens model numbers.',
    cinematic:
      'Write a cinematic film-still prompt highlighting framing, atmospheric depth, practical and key lighting, color grading, lens bokeh, and emotional tone present in the frame.',
    realistic:
      'Focus on true-to-life optical realism, organic imperfections, realistic lighting physics, accurate proportions, and authentic textures without artificial stylization.',
    anime:
      'Describe the visual using authentic Japanese animation vocabulary grounded in the image: linework weight, cel shading, background painting style, color washes, and framing.',
    illustration:
      'Focus on artistic medium, brushwork or ink linework, paper/canvas texture, color palette, stylized proportions, and editorial illustration composition.',
  };

  const formatGuides: Record<string, string> = {
    general: 'Output clean, natural prompt prose ready to copy into any AI image generator.',
    structured: 'Use clean labeled headings with concise values on separate lines.',
    'graphic-design': 'Tailor wording for graphic design and layout generation clarity.',
    json: 'Ensure the `prompt` field is a valid, indented JSON string representing the image prompt specification.',
    flux: 'Format for Flux: rich, natural-language descriptive sentences with strong spatial precision, clear lighting descriptions, and no artificial tag spam or Midjourney flags.',
    midjourney:
      'Format for Midjourney: vivid, concise comma-separated visual phrases ordered by subject prominence and spatial context, ending with appropriate Midjourney formatting parameters such as --ar (matching the visible framing) and --v 6.1.',
    'stable-diffusion':
      'Format for Stable Diffusion: crisp comma-separated descriptive tags and subtle emphasis weights like (key detail:1.2) where helpful, paired with a relevant negativePrompt.',
  };

  return `${modeGuides[mode] ?? modeGuides.general}\nTarget prompt format: ${formatGuides[modelFormat] ?? formatGuides.general}`;
}

function buildDeepImageAnalysisInstruction(
  mode: string,
  modelFormat: string,
  language: string
): string {
  return [
    'You are the deep visual analysis and prompt engineering engine for ImagePrompt.org.',
    'PRIMARY GOAL: Inspect the ENTIRE uploaded image with forensic visual care—center, left side, right side, top section, bottom section, foreground, middle ground, background, and all corners/edges—so no visible subject, small object, accessory, spatial relationship, or background cue is overlooked.',
    'INTERNAL MULTI-PASS INSPECTION PROTOCOL (execute silently inside your reasoning; NEVER expose pass labels or internal notes in the final JSON output):\n' +
      'PASS 1 — Global Scene: Grasp the complete setting, overall activity, visual style, and framing.\n' +
      'PASS 2 — Complete Subject Inventory: Count and distinguish every visible person, animal, character, vehicle, building, plant, and decoration; never confuse one subject with another.\n' +
      'PASS 3 — Appearance, Clothing, Poses & Interactions: Examine exact sitting/standing/leaning postures, hand and limb placements, hugging or physical contact, facial expressions, clothing types, colors, patterns, sleeves, collars, shoes, and accessories.\n' +
      'PASS 4 — Full Background & Edges: Inspect every corner and background layer for buildings/cabins, doors, windows, fences, chairs, trees and branches, flowers, mountains/hills, clouds in the sky, atmospheric haze, water/reflections, grass, paths/roads, and environmental props.\n' +
      'PASS 5 — Micro-Details & Visible Text: Scan closely for small or partially occluded items often missed—wristwatches, rings, bracelets, necklaces, earrings, hairbands/hair clips, buttons, stitching, small fabric patterns, checkered blankets/cloths, picnic baskets, items near hands or feet, flowers, leaves, and small objects near frame edges. Transcribe readable text/logos verbatim; mark blurred/cropped text as partially readable or unclear; NEVER invent text.\n' +
      'PASS 6 — Spatial Relationships, Lighting & Camera: Anchor every subject and object using clear spatial terms (left side, right side, center, upper section, lower section, foreground, middle ground, background, behind, beside, in front of, near, between). Analyze main light source, sunlight direction, intensity, shadows, reflections, warm/cool palette, textures, camera angle, perspective, framing, and apparent depth of field without fabricating unobservable camera hardware specs.\n' +
      'PASS 7 — Strict Verification Cross-Check: Verify every single candidate detail directly against the pixels of the uploaded image. Remove or soften anything uncertain or occluded.\n' +
      'PASS 8 — Final Synthesis: Populate all 17 `analysis` fields first, then synthesize the verified observations into `prompt` and `negativePrompt`.',
    'ZERO-HALLUCINATION RULE: Accuracy is strictly more important than length. Never invent people, animals, objects, accessories, clothing, background elements, colors, text, facial expressions, or camera specifications. If an item is partially hidden or ambiguous, phrase cautiously or omit it. If a category (e.g., characters, clothing, facial expressions) is absent from the image, state "None visible" (in the target language).',
    'FINAL PROMPT SYNTHESIS REQUIREMENTS: Ensure `prompt` accurately integrates all verified visible elements without unnecessary repetition: (1) main subjects & exact count, (2) appearance & detailed clothing, (3) accessories, (4) facial expressions, poses & interactions, (5) exact spatial positions, (6) small objects & micro-details, (7) background & environment, (8) readable text/symbols if present, (9) colors & textures, (10) lighting & shadows, (11) camera angle & composition, and (12) overall visual style—formatted cleanly according to the selected mode and format below.',
    formatInstructionsForModeAndModel(mode, modelFormat),
    languageInstruction(language),
  ].join('\n\n');
}

function languageInstruction(language: string): string {
  if (language === 'Automatic') {
    return 'Write the prompt and analysis in the most natural language matching the user context (default to English if an image contains no clear non-English text).';
  }
  return `Write the ENTIRE generated prompt, negative prompt, and visual analysis fields strictly in ${language}.`;
}

// Strict SSRF check for user-supplied image URLs
function isPrivateOrReservedIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const parts = ip.split('.').map(Number);
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return true;
    const [a, b] = parts;
    if (a === 0) return true; // 0.0.0.0/8
    if (a === 10) return true; // 10.0.0.0/8
    if (a === 127) return true; // 127.0.0.0/8
    if (a === 169 && b === 254) return true; // 169.254.0.0/16 (cloud metadata)
    if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
    if (a === 192 && b === 168) return true; // 192.168.0.0/16
    if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
    if (a >= 224) return true; // multicast & reserved
    return false;
  }
  if (net.isIPv6(ip)) {
    const normalized = ip.toLowerCase();
    if (
      normalized === '::1' ||
      normalized === '::' ||
      normalized.startsWith('fe80:') ||
      normalized.startsWith('fc') ||
      normalized.startsWith('fd') ||
      normalized.startsWith('::ffff:127.') ||
      normalized.startsWith('::ffff:10.') ||
      normalized.startsWith('::ffff:169.254.') ||
      normalized.startsWith('::ffff:192.168.') ||
      normalized.startsWith('::ffff:172.')
    ) {
      return true;
    }
    return false;
  }
  return true;
}

async function assertSafeExternalUrl(rawUrl: string): Promise<URL> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error('Please enter a valid http:// or https:// image URL.');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Only http:// and https:// image URLs are supported.');
  }

  const host = parsed.hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal')
  ) {
    throw new Error('Private or local network URLs are not permitted.');
  }

  if (net.isIP(host)) {
    if (isPrivateOrReservedIp(host)) {
      throw new Error('Private or reserved IP addresses are not permitted.');
    }
    return parsed;
  }

  const records = await dns.lookup(host, { all: true });
  if (!records.length) {
    throw new Error('Could not resolve that image host.');
  }
  for (const rec of records) {
    if (isPrivateOrReservedIp(rec.address)) {
      throw new Error('That URL resolves to a restricted network address.');
    }
  }

  return parsed;
}

interface FeedbackEntry {
  id: string;
  type: 'feedback' | 'bug' | 'feature';
  rating: number;
  name: string;
  email: string;
  message: string;
  createdAt: string;
}

const recentFeedbackStore: FeedbackEntry[] = [];

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '25mb' }));

  // Health & non-secret config readiness check (never claims connected without live request)
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      service: 'ImagePrompt.org',
      freeTierModel: FREE_TIER_MODEL,
      apiKeyConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    });
  });

  // 1. Image to Prompt Endpoint
  app.post('/api/image-to-prompt', async (req: Request, res: Response) => {
    try {
      const { imageBase64, mimeType, mode = 'general', modelFormat = 'general', language = 'English' } =
        req.body ?? {};

      if (typeof imageBase64 !== 'string' || imageBase64.length < 20) {
        return res.status(400).json({ error: 'Please upload a valid image before generating a prompt.' });
      }
      if (imageBase64.length > 20 * 1024 * 1024) {
        return res.status(413).json({ error: 'Image is too large. Please upload an image under 15 MB.' });
      }
      const normalizedMime = typeof mimeType === 'string' ? mimeType.toLowerCase() : '';
      if (!ALLOWED_MIME_TYPES.has(normalizedMime)) {
        return res.status(400).json({ error: 'Unsupported image format. Please use PNG, JPG, JPEG, or WEBP.' });
      }
      if (!VALID_MODES.has(mode) || !VALID_FORMATS.has(modelFormat) || !VALID_LANGUAGES.has(language)) {
        return res.status(400).json({ error: 'Invalid mode, format, or language selection.' });
      }

      const ai = getGeminiClient();

      const systemInstruction = buildDeepImageAnalysisInstruction(mode, modelFormat, language);

      const response = await withTransientRetry(() =>
        ai.models.generateContent({
          model: FREE_TIER_MODEL,
          contents: {
            parts: [
              {
                inlineData: {
                  mimeType: normalizedMime === 'image/jpg' ? 'image/jpeg' : normalizedMime,
                  data: imageBase64,
                },
              },
              {
                text: `Perform a complete multi-pass inspection of this image across the center, left, right, top, bottom, foreground, middle ground, background, and corners. First populate every field in \`analysis\` using only verified visual facts (including subject counts, exact poses and interactions, spatial relationships, clothing and small accessories, micro-objects, background elements, and any visible text). Then synthesize a faithful, detailed ${mode} prompt formatted for ${modelFormat} in ${language}.`,
              },
            ],
          },
          config: {
            systemInstruction,
            thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                analysis: {
                  type: Type.OBJECT,
                  description:
                    'Complete 17-point visual inspection grounded strictly in the uploaded image. Populate this thoroughly before generating the final prompt.',
                  properties: {
                    mainSubject: {
                      type: Type.STRING,
                      description: 'Primary subjects, exact count, and their core activity or interaction.',
                    },
                    characters: {
                      type: Type.STRING,
                      description:
                        'Every visible person, animal, or character, their count, distinct appearance, sitting/standing/hugging posture, and exact position (left, right, center, foreground, etc.), or "None visible".',
                    },
                    objects: {
                      type: Type.STRING,
                      description:
                        'All notable and small objects (including baskets, cloths, furniture, props, items near hands/feet or frame edges) with their spatial positions.',
                    },
                    background: {
                      type: Type.STRING,
                      description:
                        'All background structures, cabins/buildings, doors, windows, fences, trees, branches, flowers, hills/mountains, sky, clouds, and atmospheric haze.',
                    },
                    environment: {
                      type: Type.STRING,
                      description:
                        'Overall indoor/outdoor setting, terrain, ground surface, paths, water/reflections, and spatial layout across foreground, middle ground, and background.',
                    },
                    lighting: {
                      type: Type.STRING,
                      description: 'Main light source, direction, intensity, shadows, highlights, and reflections.',
                    },
                    cameraAngle: {
                      type: Type.STRING,
                      description:
                        'Visible camera angle, perspective, framing, and apparent depth of field (without inventing unobservable lens/camera hardware specs).',
                    },
                    composition: {
                      type: Type.STRING,
                      description:
                        'Spatial arrangement and relationships (left/right/center/behind/beside/between/in front of) across all visual layers.',
                    },
                    colors: {
                      type: Type.STRING,
                      description: 'Visible color palette, warm/cool balance, and distinct color combinations.',
                    },
                    textures: {
                      type: Type.STRING,
                      description: 'Visible surface and material textures (fabrics, fur, skin, stone, wood, foliage, etc.).',
                    },
                    clothing: {
                      type: Type.STRING,
                      description:
                        'Detailed garments, colors, patterns, collars, sleeves, shoes, and small accessories (watches, rings, bracelets, necklaces, earrings, hairbands, buttons, stitching), or "None visible".',
                    },
                    facialExpressions: {
                      type: Type.STRING,
                      description:
                        'Observed facial expressions, gaze direction, and body language for each visible person/animal, or "None visible".',
                    },
                    artStyle: {
                      type: Type.STRING,
                      description: 'Observed photographic, cinematic, illustrated, anime, or graphic style.',
                    },
                    mood: {
                      type: Type.STRING,
                      description: 'Emotional tone conveyed by the subjects and scene.',
                    },
                    atmosphere: {
                      type: Type.STRING,
                      description: 'Environmental atmosphere (e.g., mist, haze, crisp daylight, cozy interior warmth).',
                    },
                    imageQuality: {
                      type: Type.STRING,
                      description: 'Observed sharpness, clarity, grain/noise, or focus falloff.',
                    },
                    importantDetails: {
                      type: Type.STRING,
                      description:
                        'Small objects, corner/edge elements, partially visible items, decorations, and exact visible text/logos (or note if text is unclear), or "None visible".',
                    },
                  },
                  required: [
                    'mainSubject',
                    'characters',
                    'objects',
                    'background',
                    'environment',
                    'lighting',
                    'cameraAngle',
                    'composition',
                    'colors',
                    'textures',
                    'clothing',
                    'facialExpressions',
                    'artStyle',
                    'mood',
                    'atmosphere',
                    'imageQuality',
                    'importantDetails',
                  ],
                  propertyOrdering: [
                    'mainSubject',
                    'characters',
                    'clothing',
                    'facialExpressions',
                    'objects',
                    'importantDetails',
                    'background',
                    'environment',
                    'composition',
                    'cameraAngle',
                    'lighting',
                    'colors',
                    'textures',
                    'artStyle',
                    'mood',
                    'atmosphere',
                    'imageQuality',
                  ],
                },
                detectedLanguage: {
                  type: Type.STRING,
                  description: 'The language used in the generated prompt.',
                },
                prompt: {
                  type: Type.STRING,
                  description:
                    'The complete, accurate, ready-to-use image generation prompt synthesizing all verified details from `analysis` in the selected mode, format, and language without inventing facts or repeating phrases.',
                },
                negativePrompt: {
                  type: Type.STRING,
                  description:
                    'Concise negative prompt listing artifacts or unwanted elements to avoid when recreating this image.',
                },
              },
              required: ['analysis', 'detectedLanguage', 'prompt', 'negativePrompt'],
              propertyOrdering: ['analysis', 'detectedLanguage', 'prompt', 'negativePrompt'],
            },
          },
        })
      );

      const rawText = response.text?.trim();
      if (!rawText) {
        return res.status(502).json({ error: 'The AI returned an empty response. Please try again.' });
      }

      const parsed = parseGeminiJson<{
        prompt?: string;
        negativePrompt?: string;
        detectedLanguage?: string;
        analysis?: Record<string, string>;
      }>(rawText);
      let finalPrompt = String(parsed.prompt ?? '').trim();

      if (mode === 'json' || modelFormat === 'json') {
        try {
          const parsedInner = JSON.parse(finalPrompt);
          finalPrompt = JSON.stringify(parsedInner, null, 2);
        } catch {
          // Wrap cleanly if the model returned non-JSON text while JSON mode was chosen
          finalPrompt = JSON.stringify(
            {
              prompt: finalPrompt,
              analysis: parsed.analysis ?? {},
              negative_prompt: parsed.negativePrompt ?? '',
            },
            null,
            2
          );
        }
      }

      return res.json({
        prompt: finalPrompt,
        negativePrompt: String(parsed.negativePrompt ?? ''),
        language: String(parsed.detectedLanguage ?? language),
        mode,
        modelFormat,
        analysis: parsed.analysis,
      });
    } catch (err) {
      const classified = classifyGeminiError(err);
      return res.status(classified.status).json({ error: classified.message, code: classified.code });
    }
  });

  // 2. Text to Prompt Endpoint
  app.post('/api/text-to-prompt', async (req: Request, res: Response) => {
    try {
      const {
        inputText,
        mode = 'detailed',
        modelFormat = 'general',
        style = 'Photorealistic',
        language = 'English',
      } = req.body ?? {};

      if (typeof inputText !== 'string' || inputText.trim().length < 2) {
        return res.status(400).json({ error: 'Please enter a short description or idea first.' });
      }
      if (inputText.length > 4000) {
        return res.status(400).json({ error: 'Input description must be under 4,000 characters.' });
      }
      if (!VALID_MODES.has(mode) || !VALID_FORMATS.has(modelFormat) || !VALID_LANGUAGES.has(language)) {
        return res.status(400).json({ error: 'Invalid mode, format, or language selection.' });
      }

      const safeStyle = typeof style === 'string' ? style.slice(0, 80) : 'Photorealistic';
      const ai = getGeminiClient();

      const systemInstruction = [
        'You are an expert AI image prompt architect for ImagePrompt.org.',
        'Transform the user’s basic idea into a vivid, coherent, production-ready image generation prompt while staying faithful to the user’s core intent.',
        `Desired visual style direction: ${safeStyle}.`,
        formatInstructionsForModeAndModel(mode, modelFormat),
        languageInstruction(language),
      ].join('\n\n');

      const response = await withTransientRetry(() =>
        ai.models.generateContent({
          model: FREE_TIER_MODEL,
          contents: `Expand and refine this basic concept into a professional image generation prompt:\n\n"${inputText.trim()}"`,
          config: {
            systemInstruction,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                prompt: { type: Type.STRING },
                negativePrompt: { type: Type.STRING },
                detectedLanguage: { type: Type.STRING },
              },
              required: ['prompt', 'negativePrompt', 'detectedLanguage'],
            },
          },
        })
      );

      const rawText = response.text?.trim();
      if (!rawText) {
        return res.status(502).json({ error: 'The AI returned an empty response. Please try again.' });
      }

      const parsed = parseGeminiJson<{ prompt?: string; negativePrompt?: string; detectedLanguage?: string }>(rawText);
      let finalPrompt = String(parsed.prompt ?? '').trim();

      if (mode === 'json' || modelFormat === 'json') {
        try {
          finalPrompt = JSON.stringify(JSON.parse(finalPrompt), null, 2);
        } catch {
          finalPrompt = JSON.stringify(
            {
              concept: inputText.trim(),
              style: safeStyle,
              prompt: finalPrompt,
              negative_prompt: parsed.negativePrompt ?? '',
            },
            null,
            2
          );
        }
      }

      return res.json({
        prompt: finalPrompt,
        negativePrompt: String(parsed.negativePrompt ?? ''),
        language: String(parsed.detectedLanguage ?? language),
        mode,
        modelFormat,
      });
    } catch (err) {
      const classified = classifyGeminiError(err);
      return res.status(classified.status).json({ error: classified.message, code: classified.code });
    }
  });

  // 3. Prompt Customization Endpoint
  app.post('/api/customize-prompt', async (req: Request, res: Response) => {
    try {
      const {
        currentPrompt,
        action,
        customDetail = '',
        mode = 'general',
        modelFormat = 'general',
        language = 'English',
      } = req.body ?? {};

      if (typeof currentPrompt !== 'string' || currentPrompt.trim().length < 3) {
        return res.status(400).json({ error: 'Generate or enter a prompt before customizing it.' });
      }
      if (currentPrompt.length > 10000) {
        return res.status(400).json({ error: 'Prompt text is too long to customize.' });
      }
      if (!VALID_CUSTOMIZE_ACTIONS.has(action)) {
        return res.status(400).json({ error: 'Invalid customization action.' });
      }
      if (!VALID_MODES.has(mode) || !VALID_FORMATS.has(modelFormat) || !VALID_LANGUAGES.has(language)) {
        return res.status(400).json({ error: 'Invalid mode, format, or language selection.' });
      }

      const safeDetail = typeof customDetail === 'string' ? customDetail.trim().slice(0, 300) : '';
      const actionInstructions: Record<string, string> = {
        shorter: 'Condense the prompt into a crisp, high-impact shorter version while preserving the essential subject, lighting, and style.',
        detailed: 'Expand the prompt with richer texture, material fidelity, atmospheric depth, lighting nuance, and fine visual specifics without contradicting the core scene.',
        improve: 'Elevate wording precision, visual clarity, and generator compatibility for stronger image output while keeping the exact core subject.',
        style: `Transform the artistic style of the prompt${safeDetail ? ` to: ${safeDetail}` : ' into a refined, distinct artistic aesthetic'} while keeping the core subject intact.`,
        lighting: `Modify the lighting setup in the prompt${safeDetail ? ` to: ${safeDetail}` : ' with dramatic, cohesive directional lighting'} while preserving the subject.`,
        camera: `Modify the camera angle, lens perspective, and framing${safeDetail ? ` to: ${safeDetail}` : ' for stronger visual storytelling'} while preserving the subject.`,
        composition: `Refine the spatial composition and framing${safeDetail ? ` to: ${safeDetail}` : ' using strong visual balance and depth layering'} while preserving the subject.`,
        regenerate: 'Create a fresh, well-crafted variation of this prompt preserving the exact subject and facts with newly refined phrasing.',
      };

      const ai = getGeminiClient();
      const systemInstruction = [
        'You are the prompt refinement engine for ImagePrompt.org.',
        actionInstructions[action],
        formatInstructionsForModeAndModel(mode, modelFormat),
        languageInstruction(language),
      ].join('\n\n');

      const response = await withTransientRetry(() =>
        ai.models.generateContent({
          model: FREE_TIER_MODEL,
          contents: `Current prompt:\n\n${currentPrompt.trim()}\n\nApply the requested refinement and return the updated prompt.`,
          config: {
            systemInstruction,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                prompt: { type: Type.STRING },
                negativePrompt: { type: Type.STRING },
              },
              required: ['prompt', 'negativePrompt'],
            },
          },
        })
      );

      const rawText = response.text?.trim();
      if (!rawText) {
        return res.status(502).json({ error: 'The AI returned an empty response. Please try again.' });
      }

      const parsed = parseGeminiJson<{ prompt?: string; negativePrompt?: string }>(rawText);
      let finalPrompt = String(parsed.prompt ?? '').trim();
      if (mode === 'json' || modelFormat === 'json') {
        try {
          finalPrompt = JSON.stringify(JSON.parse(finalPrompt), null, 2);
        } catch {
          finalPrompt = JSON.stringify({ prompt: finalPrompt, negative_prompt: parsed.negativePrompt ?? '' }, null, 2);
        }
      }

      return res.json({
        prompt: finalPrompt,
        negativePrompt: String(parsed.negativePrompt ?? ''),
      });
    } catch (err) {
      const classified = classifyGeminiError(err);
      return res.status(classified.status).json({ error: classified.message, code: classified.code });
    }
  });

  // 4. Safe External Image URL Fetcher (SSRF-hardened)
  app.post('/api/fetch-image-url', async (req: Request, res: Response) => {
    try {
      const { url } = req.body ?? {};
      if (typeof url !== 'string' || !url.trim() || url.length > 2048) {
        return res.status(400).json({ error: 'Please enter a valid image URL.' });
      }

      let currentUrl = await assertSafeExternalUrl(url.trim());
      let response: globalThis.Response | null = null;

      // Manually follow at most 3 safe redirects so every hop passes SSRF validation
      for (let hop = 0; hop < 4; hop++) {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 10000);
        try {
          response = await fetch(currentUrl.toString(), {
            method: 'GET',
            redirect: 'manual',
            signal: controller.signal,
            headers: {
              Accept: 'image/png, image/jpeg, image/webp, image/*;q=0.8',
              'User-Agent': 'ImagePrompt.org/1.0',
            },
          });
        } finally {
          clearTimeout(timeout);
        }

        if (response.status >= 300 && response.status < 400) {
          const location = response.headers.get('location');
          if (!location) {
            return res.status(400).json({ error: 'Image URL returned an invalid redirect.' });
          }
          const nextUrl = new URL(location, currentUrl);
          currentUrl = await assertSafeExternalUrl(nextUrl.toString());
          continue;
        }
        break;
      }

      if (!response || !response.ok) {
        return res.status(400).json({
          error: `Could not fetch image from that URL (HTTP ${response?.status ?? 'error'}).`,
        });
      }

      const contentTypeHeader = (response.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
      if (!ALLOWED_MIME_TYPES.has(contentTypeHeader)) {
        return res.status(400).json({
          error: 'The URL did not return a PNG, JPG, JPEG, or WEBP image.',
        });
      }

      const contentLength = Number(response.headers.get('content-length') || 0);
      const maxBytes = 10 * 1024 * 1024;
      if (contentLength > maxBytes) {
        return res.status(413).json({ error: 'Remote image exceeds the 10 MB limit.' });
      }

      const arrayBuffer = await response.arrayBuffer();
      if (arrayBuffer.byteLength === 0 || arrayBuffer.byteLength > maxBytes) {
        return res.status(400).json({ error: 'Remote image is empty or exceeds 10 MB.' });
      }

      const base64 = Buffer.from(arrayBuffer).toString('base64');
      const normalizedMime = contentTypeHeader === 'image/jpg' ? 'image/jpeg' : contentTypeHeader;
      const pathnameParts = currentUrl.pathname.split('/').filter(Boolean);
      const fileName = pathnameParts[pathnameParts.length - 1] || 'remote-image.jpg';

      return res.json({
        base64,
        mimeType: normalizedMime,
        fileName: fileName.slice(0, 120),
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to fetch that image URL.';
      return res.status(400).json({ error: msg });
    }
  });

  // 5. Feedback Submission Endpoint
  app.post('/api/feedback', (req: Request, res: Response) => {
    const { type = 'feedback', rating = 5, name = '', email = '', message = '' } = req.body ?? {};
    const validTypes = new Set(['feedback', 'bug', 'feature']);
    if (!validTypes.has(type)) {
      return res.status(400).json({ error: 'Please select a valid feedback category.' });
    }
    const numericRating = Number(rating);
    if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ error: 'Please provide a rating between 1 and 5.' });
    }
    if (typeof message !== 'string' || message.trim().length < 6 || message.length > 3000) {
      return res.status(400).json({ error: 'Please enter a message between 6 and 3,000 characters.' });
    }
    const safeEmail = typeof email === 'string' ? email.trim().slice(0, 160) : '';
    if (safeEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(safeEmail)) {
      return res.status(400).json({ error: 'Please enter a valid email address or leave it blank.' });
    }

    const entry: FeedbackEntry = {
      id: `fb_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      type,
      rating: numericRating,
      name: typeof name === 'string' ? name.trim().slice(0, 100) : '',
      email: safeEmail,
      message: message.trim(),
      createdAt: new Date().toISOString(),
    };

    recentFeedbackStore.unshift(entry);
    if (recentFeedbackStore.length > 200) {
      recentFeedbackStore.pop();
    }

    return res.status(201).json({
      ok: true,
      id: entry.id,
      message: 'Thank you! Your submission has been received by the ImagePrompt.org team.',
    });
  });

  // 6. Contact Us Endpoint
  app.post('/api/contact', (req: Request, res: Response) => {
    const { name = '', email = '', subject = '', message = '' } = req.body ?? {};
    if (typeof name !== 'string' || name.trim().length < 2 || name.length > 120) {
      return res.status(400).json({ error: 'Please enter your name.' });
    }
    if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (typeof subject !== 'string' || subject.trim().length < 3 || subject.length > 160) {
      return res.status(400).json({ error: 'Please enter a brief subject.' });
    }
    if (typeof message !== 'string' || message.trim().length < 10 || message.length > 4000) {
      return res.status(400).json({ error: 'Please enter a message of at least 10 characters.' });
    }

    return res.status(201).json({
      ok: true,
      message: 'Message received. We will review your inquiry and reply as soon as possible.',
    });
  });

  // Serve Vite dev middleware or static production build
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ImagePrompt.org server listening on http://localhost:${PORT}`);
  });
}

startServer();
