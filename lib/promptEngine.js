import dns from 'dns/promises';
import net from 'net';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';
export const FREE_TIER_MODEL = 'gemini-3.5-flash-lite';
export const FALLBACK_FREE_TIER_MODEL = 'gemini-4-hydrogen';
export const QUOTA_EXHAUSTED_MESSAGE = 'Free AI generation limit temporarily reached. Please try again later.';
export const ALLOWED_MIME_TYPES = new Set(['image/png', 'image/jpeg', 'image/jpg', 'image/webp']);
export const VALID_MODES = new Set([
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
export const VALID_FORMATS = new Set([
    'general',
    'structured',
    'graphic-design',
    'json',
    'flux',
    'midjourney',
    'stable-diffusion',
]);
export const VALID_LANGUAGES = new Set([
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
export const VALID_CUSTOMIZE_ACTIONS = new Set([
    'shorter',
    'detailed',
    'improve',
    'style',
    'lighting',
    'camera',
    'composition',
    'regenerate',
]);
function getServerGeminiApiKey() {
    return (process.env.GEMINI_API_KEY ||
        process.env.GOOGLE_API_KEY ||
        process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
        process.env.GOOGLE_GEMINI_API_KEY ||
        process.env.API_KEY ||
        '').trim();
}
export function getGeminiClient() {
    const apiKey = getServerGeminiApiKey();
    if (!apiKey) {
        const err = new Error('Server Gemini API key is not configured. Set GEMINI_API_KEY in server environment secrets.');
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
export function classifyGeminiError(err) {
    if (err && typeof err === 'object') {
        const anyErr = err;
        const msg = String(anyErr.message ?? '');
        const status = Number(anyErr.status || anyErr.statusCode || 0);
        if (anyErr.code === 'MISSING_API_KEY') {
            return {
                status: 503,
                code: 'MISSING_API_KEY',
                message: 'Gemini API key is not configured on the server yet. Please configure GEMINI_API_KEY in your hosting Environment Variables / Secrets.',
            };
        }
        if (status === 429 ||
            msg.includes('RESOURCE_EXHAUSTED') ||
            msg.includes('429') ||
            /quota|rate\s*limit|too many requests/i.test(msg)) {
            return {
                status: 429,
                code: 'QUOTA_EXHAUSTED',
                message: QUOTA_EXHAUSTED_MESSAGE,
            };
        }
        if (status === 401 ||
            status === 403 ||
            msg.includes('API_KEY_INVALID') ||
            msg.includes('PERMISSION_DENIED')) {
            return {
                status: 403,
                code: 'API_KEY_INVALID',
                message: 'The configured server Gemini API key was rejected. Please verify GEMINI_API_KEY in Environment Variables / Secrets.',
            };
        }
        if (status === 400) {
            return {
                status: 400,
                code: 'BAD_REQUEST',
                message: 'Unable to process this input. Please check the image format or prompt text and try again.',
            };
        }
        if (status === 404 || msg.includes('NOT_FOUND')) {
            return {
                status: 404,
                code: 'MODEL_NOT_FOUND',
                message: 'The configured AI model is currently unavailable for this API key. Please try again shortly.',
            };
        }
        if (status === 503 || msg.includes('UNAVAILABLE') || /high demand|temporarily unavailable/i.test(msg)) {
            return {
                status: 503,
                code: 'SERVICE_BUSY',
                message: 'The free AI service is temporarily busy. Please try again in a few seconds.',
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
function parseGeminiJson(rawText) {
    const cleaned = rawText
        .trim()
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/\s*```$/i, '')
        .trim();
    return JSON.parse(cleaned);
}
function isNonRetryableGeminiError(err) {
    const anyErr = err;
    const status = Number(anyErr?.status || anyErr?.statusCode || 0);
    const msg = String(anyErr?.message ?? '');
    return (anyErr?.code === 'MISSING_API_KEY' ||
        status === 400 ||
        status === 401 ||
        status === 403 ||
        status === 404 ||
        status === 429 ||
        msg.includes('429') ||
        msg.includes('NOT_FOUND') ||
        msg.includes('RESOURCE_EXHAUSTED') ||
        msg.includes('API_KEY_INVALID') ||
        msg.includes('PERMISSION_DENIED'));
}
function withTimeout(promise, ms, timeoutMessage) {
    return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
            reject(Object.assign(new Error(timeoutMessage), { status: 503 }));
        }, ms);
        promise.then((val) => {
            clearTimeout(timer);
            resolve(val);
        }, (err) => {
            clearTimeout(timer);
            reject(err);
        });
    });
}
async function generateWithFreeTierFallback(operation) {
    const backoffs = [600, 1100, 1800];
    let lastError;
    for (let attempt = 0; attempt <= backoffs.length; attempt++) {
        try {
            return await withTimeout(operation(FREE_TIER_MODEL, ThinkingLevel.MINIMAL), 20000, 'Primary free AI request timed out');
        }
        catch (err) {
            lastError = err;
            if (isNonRetryableGeminiError(err))
                throw err;
            if (attempt < backoffs.length) {
                const jitter = Math.floor(Math.random() * 250);
                await new Promise((r) => setTimeout(r, backoffs[attempt] + jitter));
            }
        }
    }
    // Final fallback to gemini-4-hydrogen with strict 18s ceiling so it never hangs
    try {
        return await withTimeout(operation(FALLBACK_FREE_TIER_MODEL, ThinkingLevel.LOW), 18000, 'Fallback free AI request timed out');
    }
    catch (fallbackErr) {
        throw fallbackErr ?? lastError;
    }
}
function formatInstructionsForModeAndModel(mode, modelFormat) {
    const modeGuides = {
        general: 'Write a clear, cohesive, high-accuracy general-purpose image generation prompt that captures every important visible visual element naturally.',
        structured: 'Format the prompt into clearly labeled readable sections: Subject, Characters & Expression, Setting & Background, Composition & Camera, Lighting & Color Palette, Textures & Materials, Style & Mood.',
        'graphic-design': 'Emphasize graphic design qualities actually visible: layout hierarchy, typography treatment, color harmony, negative space, vector/print finish, grid balance, and visual communication.',
        json: 'Format the prompt string itself as a clean, valid, pretty-printed JSON object string containing keys: subjects, spatial_positions, clothing_and_accessories, small_details, environment_and_background, visible_text, composition_and_camera, lighting, palette, textures, style, and mood.',
        detailed: 'Write an exhaustive, deeply descriptive prompt capturing all visible subjects, exact spatial positions, micro-details, small objects, clothing/accessories, foreground-to-background depth, visible text, textures, lighting, and reflections.',
        photography: 'Describe the image in authentic photographic terms strictly grounded in what is visible: camera angle, perspective, framing, apparent depth of field, lighting direction and quality, shadows, tonal contrast, and surface textures—without assuming unverifiable camera brand or lens model numbers.',
        cinematic: 'Write a cinematic film-still prompt highlighting framing, atmospheric depth, practical and key lighting, color grading, lens bokeh, and emotional tone present in the frame.',
        realistic: 'Focus on true-to-life optical realism, organic imperfections, realistic lighting physics, accurate proportions, and authentic textures without artificial stylization.',
        anime: 'Describe the visual using authentic Japanese animation vocabulary grounded in the image: linework weight, cel shading, background painting style, color washes, and framing.',
        illustration: 'Focus on artistic medium, brushwork or ink linework, paper/canvas texture, color palette, stylized proportions, and editorial illustration composition.',
    };
    const formatGuides = {
        general: 'Output clean, natural prompt prose ready to copy into any AI image generator.',
        structured: 'Use clean labeled headings with concise values on separate lines.',
        'graphic-design': 'Tailor wording for graphic design and layout generation clarity.',
        json: 'Ensure the `prompt` field is a valid, indented JSON string representing the image prompt specification.',
        flux: 'Format for Flux: rich, natural-language descriptive sentences with strong spatial precision, clear lighting descriptions, and no artificial tag spam or Midjourney flags.',
        midjourney: 'Format for Midjourney: vivid, concise comma-separated visual phrases ordered by subject prominence and spatial context, ending with appropriate Midjourney formatting parameters such as --ar (matching the visible framing) and --v 6.1.',
        'stable-diffusion': 'Format for Stable Diffusion: crisp comma-separated descriptive tags and subtle emphasis weights like (key detail:1.2) where helpful, paired with a relevant negativePrompt.',
    };
    return `${modeGuides[mode] ?? modeGuides.general}\nTarget prompt format: ${formatGuides[modelFormat] ?? formatGuides.general}`;
}
function languageInstruction(language) {
    if (language === 'Automatic') {
        return 'Write the prompt and analysis in the most natural language matching the user context (default to English if an image contains no clear non-English text).';
    }
    return `Write the ENTIRE generated prompt, negative prompt, and visual analysis fields strictly in ${language}.`;
}
function buildDeepImageAnalysisInstruction(mode, modelFormat, language) {
    return [
        'You are the fast, high-precision visual analysis and prompt engineering engine for ImagePrompt.org.',
        'Scan the entire uploaded image—center, left, right, top, bottom, foreground, middle ground, background, and corners—before writing the response.',
        'Capture all verified visible elements: exact subject counts, sitting/standing/hugging postures and interactions, clothing/colors/patterns, small accessories (watches, hairbands, jewelry, buttons), small/corner objects (baskets, checkered cloths, plants, flowers), background structures/sky/clouds/haze, exact readable text (or note if unclear), spatial positions (left/right/center/behind/beside/in front of), lighting/shadows, and camera framing without fabricating unobservable camera specs.',
        'ZERO-HALLUCINATION & CONCISENESS RULE: Never invent details, text, or camera specs not visible in the image. Never output bounding box coordinates or box_2d arrays. Keep each `analysis` field crisp and factual (1 short phrase or 1 concise sentence per field, or "None visible" when absent) so output is fast and easy to scan, then synthesize all verified observations cleanly into `prompt` without unnecessary repetition.',
        formatInstructionsForModeAndModel(mode, modelFormat),
        languageInstruction(language),
    ].join('\n\n');
}
function isPrivateOrReservedIp(ip) {
    if (net.isIPv4(ip)) {
        const parts = ip.split('.').map(Number);
        if (parts.length !== 4 || parts.some((n) => Number.isNaN(n)))
            return true;
        const [a, b] = parts;
        if (a === 0)
            return true;
        if (a === 10)
            return true;
        if (a === 127)
            return true;
        if (a === 169 && b === 254)
            return true;
        if (a === 172 && b >= 16 && b <= 31)
            return true;
        if (a === 192 && b === 168)
            return true;
        if (a === 100 && b >= 64 && b <= 127)
            return true;
        if (a >= 224)
            return true;
        return false;
    }
    if (net.isIPv6(ip)) {
        const normalized = ip.toLowerCase();
        if (normalized === '::1' ||
            normalized === '::' ||
            normalized.startsWith('fe80:') ||
            normalized.startsWith('fc') ||
            normalized.startsWith('fd') ||
            normalized.startsWith('::ffff:127.') ||
            normalized.startsWith('::ffff:10.') ||
            normalized.startsWith('::ffff:169.254.') ||
            normalized.startsWith('::ffff:192.168.') ||
            normalized.startsWith('::ffff:172.')) {
            return true;
        }
        return false;
    }
    return true;
}
async function assertSafeExternalUrl(rawUrl) {
    let parsed;
    try {
        parsed = new URL(rawUrl);
    }
    catch {
        throw new Error('Please enter a valid http:// or https:// image URL.');
    }
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        throw new Error('Only http:// and https:// image URLs are supported.');
    }
    const host = parsed.hostname.toLowerCase();
    if (host === 'localhost' ||
        host.endsWith('.localhost') ||
        host.endsWith('.local') ||
        host.endsWith('.internal')) {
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
export function handleHealth() {
    return {
        status: 200,
        body: {
            ok: true,
            service: 'ImagePrompt.org',
            freeTierModel: FREE_TIER_MODEL,
            apiKeyConfigured: Boolean(getServerGeminiApiKey()),
        },
    };
}
export async function handleImageToPrompt(body) {
    try {
        const { imageBase64, mimeType, mode = 'general', modelFormat = 'general', language = 'English', } = body ?? {};
        if (typeof imageBase64 !== 'string' || imageBase64.length < 20) {
            return { status: 400, body: { error: 'Please upload a valid image before generating a prompt.' } };
        }
        if (imageBase64.length > 20 * 1024 * 1024) {
            return { status: 413, body: { error: 'Image is too large. Please upload an image under 15 MB.' } };
        }
        const normalizedMime = typeof mimeType === 'string' ? mimeType.toLowerCase() : '';
        if (!ALLOWED_MIME_TYPES.has(normalizedMime)) {
            return { status: 400, body: { error: 'Unsupported image format. Please use PNG, JPG, JPEG, or WEBP.' } };
        }
        if (typeof mode !== 'string' ||
            typeof modelFormat !== 'string' ||
            typeof language !== 'string' ||
            !VALID_MODES.has(mode) ||
            !VALID_FORMATS.has(modelFormat) ||
            !VALID_LANGUAGES.has(language)) {
            return { status: 400, body: { error: 'Invalid mode, format, or language selection.' } };
        }
        const ai = getGeminiClient();
        const systemInstruction = buildDeepImageAnalysisInstruction(mode, modelFormat, language);
        const response = await generateWithFreeTierFallback((model, thinkingLevel) => ai.models.generateContent({
            model,
            contents: {
                parts: [
                    {
                        inlineData: {
                            mimeType: normalizedMime === 'image/jpg' ? 'image/jpeg' : normalizedMime,
                            data: imageBase64,
                        },
                    },
                    {
                        text: `Perform a complete visual inspection of this image across the center, left, right, top, bottom, foreground, middle ground, background, and corners. Populate every field in \`analysis\` concisely with verified visual facts (subject counts, poses, spatial relationships, clothing and small accessories, micro-objects, background elements, and exact visible text), then synthesize a faithful ${mode} prompt formatted for ${modelFormat} in ${language}.`,
                    },
                ],
            },
            config: {
                systemInstruction,
                ...(thinkingLevel ? { thinkingConfig: { thinkingLevel } } : {}),
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        analysis: {
                            type: Type.OBJECT,
                            description: 'Complete 17-point visual inspection grounded strictly in the uploaded image.',
                            properties: {
                                mainSubject: { type: Type.STRING, description: 'Primary subjects, exact count, and their core activity or interaction.' },
                                characters: { type: Type.STRING, description: 'Every visible person, animal, or character, count, posture, and position, or "None visible".' },
                                objects: { type: Type.STRING, description: 'All notable and small objects with their spatial positions.' },
                                background: { type: Type.STRING, description: 'Background structures, trees, flowers, hills, sky, clouds, and haze.' },
                                environment: { type: Type.STRING, description: 'Overall indoor/outdoor setting, terrain, ground surface, and spatial depth.' },
                                lighting: { type: Type.STRING, description: 'Light source, direction, intensity, shadows, and reflections.' },
                                cameraAngle: { type: Type.STRING, description: 'Visible camera angle, perspective, framing, and depth of field.' },
                                composition: { type: Type.STRING, description: 'Spatial arrangement and relationships across layers.' },
                                colors: { type: Type.STRING, description: 'Visible color palette and warm/cool balance.' },
                                textures: { type: Type.STRING, description: 'Visible surface and material textures.' },
                                clothing: { type: Type.STRING, description: 'Garments, patterns, and small accessories (watches, rings, hairbands, buttons), or "None visible".' },
                                facialExpressions: { type: Type.STRING, description: 'Observed facial expressions, gaze direction, and body language, or "None visible".' },
                                artStyle: { type: Type.STRING, description: 'Observed photographic, cinematic, illustrated, anime, or graphic style.' },
                                mood: { type: Type.STRING, description: 'Emotional tone conveyed by the subjects and scene.' },
                                atmosphere: { type: Type.STRING, description: 'Environmental atmosphere.' },
                                imageQuality: { type: Type.STRING, description: 'Observed sharpness, clarity, grain, or focus falloff.' },
                                importantDetails: { type: Type.STRING, description: 'Small corner/edge items, decorations, and exact visible text/logos, or "None visible".' },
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
                        detectedLanguage: { type: Type.STRING, description: 'The language used in the generated prompt.' },
                        prompt: { type: Type.STRING, description: 'The complete, accurate, ready-to-use image generation prompt.' },
                        negativePrompt: { type: Type.STRING, description: 'Concise negative prompt listing artifacts to avoid.' },
                    },
                    required: ['analysis', 'detectedLanguage', 'prompt', 'negativePrompt'],
                    propertyOrdering: ['analysis', 'detectedLanguage', 'prompt', 'negativePrompt'],
                },
            },
        }));
        const rawText = response.text?.trim();
        if (!rawText) {
            return { status: 502, body: { error: 'The AI returned an empty response. Please try again.' } };
        }
        const parsed = parseGeminiJson(rawText);
        let finalPrompt = String(parsed.prompt ?? '').trim();
        if (mode === 'json' || modelFormat === 'json') {
            try {
                finalPrompt = JSON.stringify(JSON.parse(finalPrompt), null, 2);
            }
            catch {
                finalPrompt = JSON.stringify({
                    prompt: finalPrompt,
                    analysis: parsed.analysis ?? {},
                    negative_prompt: parsed.negativePrompt ?? '',
                }, null, 2);
            }
        }
        return {
            status: 200,
            body: {
                prompt: finalPrompt,
                negativePrompt: String(parsed.negativePrompt ?? ''),
                language: String(parsed.detectedLanguage ?? language),
                mode,
                modelFormat,
                analysis: parsed.analysis,
            },
        };
    }
    catch (err) {
        const classified = classifyGeminiError(err);
        return { status: classified.status, body: { error: classified.message, code: classified.code } };
    }
}
export async function handleTextToPrompt(body) {
    try {
        const { inputText, mode = 'detailed', modelFormat = 'general', style = 'Photorealistic', language = 'English', } = body ?? {};
        if (typeof inputText !== 'string' || inputText.trim().length < 2) {
            return { status: 400, body: { error: 'Please enter a short description or idea first.' } };
        }
        if (inputText.length > 4000) {
            return { status: 400, body: { error: 'Input description must be under 4,000 characters.' } };
        }
        if (typeof mode !== 'string' ||
            typeof modelFormat !== 'string' ||
            typeof language !== 'string' ||
            !VALID_MODES.has(mode) ||
            !VALID_FORMATS.has(modelFormat) ||
            !VALID_LANGUAGES.has(language)) {
            return { status: 400, body: { error: 'Invalid mode, format, or language selection.' } };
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
        const response = await generateWithFreeTierFallback((model, thinkingLevel) => ai.models.generateContent({
            model,
            contents: `Expand and refine this basic concept into a professional image generation prompt:\n\n"${inputText.trim()}"`,
            config: {
                systemInstruction,
                ...(thinkingLevel ? { thinkingConfig: { thinkingLevel } } : {}),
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
        }));
        const rawText = response.text?.trim();
        if (!rawText) {
            return { status: 502, body: { error: 'The AI returned an empty response. Please try again.' } };
        }
        const parsed = parseGeminiJson(rawText);
        let finalPrompt = String(parsed.prompt ?? '').trim();
        if (mode === 'json' || modelFormat === 'json') {
            try {
                finalPrompt = JSON.stringify(JSON.parse(finalPrompt), null, 2);
            }
            catch {
                finalPrompt = JSON.stringify({
                    concept: inputText.trim(),
                    style: safeStyle,
                    prompt: finalPrompt,
                    negative_prompt: parsed.negativePrompt ?? '',
                }, null, 2);
            }
        }
        return {
            status: 200,
            body: {
                prompt: finalPrompt,
                negativePrompt: String(parsed.negativePrompt ?? ''),
                language: String(parsed.detectedLanguage ?? language),
                mode,
                modelFormat,
            },
        };
    }
    catch (err) {
        const classified = classifyGeminiError(err);
        return { status: classified.status, body: { error: classified.message, code: classified.code } };
    }
}
export async function handleCustomizePrompt(body) {
    try {
        const { currentPrompt, action, customDetail = '', mode = 'general', modelFormat = 'general', language = 'English', } = body ?? {};
        if (typeof currentPrompt !== 'string' || currentPrompt.trim().length < 3) {
            return { status: 400, body: { error: 'Generate or enter a prompt before customizing it.' } };
        }
        if (currentPrompt.length > 10000) {
            return { status: 400, body: { error: 'Prompt text is too long to customize.' } };
        }
        if (typeof action !== 'string' || !VALID_CUSTOMIZE_ACTIONS.has(action)) {
            return { status: 400, body: { error: 'Invalid customization action.' } };
        }
        if (typeof mode !== 'string' ||
            typeof modelFormat !== 'string' ||
            typeof language !== 'string' ||
            !VALID_MODES.has(mode) ||
            !VALID_FORMATS.has(modelFormat) ||
            !VALID_LANGUAGES.has(language)) {
            return { status: 400, body: { error: 'Invalid mode, format, or language selection.' } };
        }
        const safeDetail = typeof customDetail === 'string' ? customDetail.trim().slice(0, 300) : '';
        const actionInstructions = {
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
        const response = await generateWithFreeTierFallback((model, thinkingLevel) => ai.models.generateContent({
            model,
            contents: `Current prompt:\n\n${currentPrompt.trim()}\n\nApply the requested refinement and return the updated prompt.`,
            config: {
                systemInstruction,
                ...(thinkingLevel ? { thinkingConfig: { thinkingLevel } } : {}),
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
        }));
        const rawText = response.text?.trim();
        if (!rawText) {
            return { status: 502, body: { error: 'The AI returned an empty response. Please try again.' } };
        }
        const parsed = parseGeminiJson(rawText);
        let finalPrompt = String(parsed.prompt ?? '').trim();
        if (mode === 'json' || modelFormat === 'json') {
            try {
                finalPrompt = JSON.stringify(JSON.parse(finalPrompt), null, 2);
            }
            catch {
                finalPrompt = JSON.stringify({ prompt: finalPrompt, negative_prompt: parsed.negativePrompt ?? '' }, null, 2);
            }
        }
        return {
            status: 200,
            body: {
                prompt: finalPrompt,
                negativePrompt: String(parsed.negativePrompt ?? ''),
            },
        };
    }
    catch (err) {
        const classified = classifyGeminiError(err);
        return { status: classified.status, body: { error: classified.message, code: classified.code } };
    }
}
export async function handleFetchImageUrl(body) {
    try {
        const { url } = body ?? {};
        if (typeof url !== 'string' || !url.trim() || url.length > 2048) {
            return { status: 400, body: { error: 'Please enter a valid image URL.' } };
        }
        let currentUrl = await assertSafeExternalUrl(url.trim());
        let response = null;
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
            }
            finally {
                clearTimeout(timeout);
            }
            if (response.status >= 300 && response.status < 400) {
                const location = response.headers.get('location');
                if (!location) {
                    return { status: 400, body: { error: 'Image URL returned an invalid redirect.' } };
                }
                const nextUrl = new URL(location, currentUrl);
                currentUrl = await assertSafeExternalUrl(nextUrl.toString());
                continue;
            }
            break;
        }
        if (!response || !response.ok) {
            return {
                status: 400,
                body: { error: `Could not fetch image from that URL (HTTP ${response?.status ?? 'error'}).` },
            };
        }
        const contentTypeHeader = (response.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
        if (!ALLOWED_MIME_TYPES.has(contentTypeHeader)) {
            return { status: 400, body: { error: 'The URL did not return a PNG, JPG, JPEG, or WEBP image.' } };
        }
        const contentLength = Number(response.headers.get('content-length') || 0);
        const maxBytes = 10 * 1024 * 1024;
        if (contentLength > maxBytes) {
            return { status: 413, body: { error: 'Remote image exceeds the 10 MB limit.' } };
        }
        const arrayBuffer = await response.arrayBuffer();
        if (arrayBuffer.byteLength === 0 || arrayBuffer.byteLength > maxBytes) {
            return { status: 400, body: { error: 'Remote image is empty or exceeds 10 MB.' } };
        }
        const base64 = Buffer.from(arrayBuffer).toString('base64');
        const normalizedMime = contentTypeHeader === 'image/jpg' ? 'image/jpeg' : contentTypeHeader;
        const pathnameParts = currentUrl.pathname.split('/').filter(Boolean);
        const fileName = pathnameParts[pathnameParts.length - 1] || 'remote-image.jpg';
        return {
            status: 200,
            body: {
                base64,
                mimeType: normalizedMime,
                fileName: fileName.slice(0, 120),
            },
        };
    }
    catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to fetch that image URL.';
        return { status: 400, body: { error: msg } };
    }
}
const recentFeedbackStore = [];
export function handleFeedback(body) {
    const { type = 'feedback', rating = 5, name = '', email = '', message = '' } = body ?? {};
    const validTypes = new Set(['feedback', 'bug', 'feature']);
    if (typeof type !== 'string' || !validTypes.has(type)) {
        return { status: 400, body: { error: 'Please select a valid feedback category.' } };
    }
    const numericRating = Number(rating);
    if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
        return { status: 400, body: { error: 'Please provide a rating between 1 and 5.' } };
    }
    if (typeof message !== 'string' || message.trim().length < 6 || message.length > 3000) {
        return { status: 400, body: { error: 'Please enter a message between 6 and 3,000 characters.' } };
    }
    const safeEmail = typeof email === 'string' ? email.trim().slice(0, 160) : '';
    if (safeEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(safeEmail)) {
        return { status: 400, body: { error: 'Please enter a valid email address or leave it blank.' } };
    }
    const entry = {
        id: `fb_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        type: type,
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
    return {
        status: 201,
        body: {
            ok: true,
            id: entry.id,
            message: 'Thank you! Your submission has been received by the ImagePrompt.org team.',
        },
    };
}
export function handleContact(body) {
    const { name = '', email = '', subject = '', message = '' } = body ?? {};
    if (typeof name !== 'string' || name.trim().length < 2 || name.length > 120) {
        return { status: 400, body: { error: 'Please enter your name.' } };
    }
    if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        return { status: 400, body: { error: 'Please enter a valid email address.' } };
    }
    if (typeof subject !== 'string' || subject.trim().length < 3 || subject.length > 160) {
        return { status: 400, body: { error: 'Please enter a brief subject.' } };
    }
    if (typeof message !== 'string' || message.trim().length < 10 || message.length > 4000) {
        return { status: 400, body: { error: 'Please enter a message of at least 10 characters.' } };
    }
    return {
        status: 201,
        body: {
            ok: true,
            message: 'Message received. We will review your inquiry and reply as soon as possible.',
        },
    };
}
