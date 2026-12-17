import {
  CustomizeAction,
  GenerationMode,
  ModelFormat,
  PromptLanguage,
  PromptResult,
} from '../types';

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function postJson<T>(url: string, body: Record<string, unknown>, retryOnBusy = false): Promise<T> {
  const attempt = async (): Promise<T> => {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    const rawText = await response.text().catch(() => '');
    let data: Record<string, unknown> = {};
    if (rawText) {
      try {
        data = JSON.parse(rawText) as Record<string, unknown>;
      } catch {
        data = {};
      }
    }

    if (!response.ok) {
      let fallbackMessage = 'Request could not be completed. Please try again.';
      if (response.status === 413) {
        fallbackMessage = 'Image is too large for upload. Please try a smaller image.';
      } else if (response.status === 504) {
        fallbackMessage = 'AI prompt generation timed out. Please try again.';
      } else if (response.status === 404) {
        fallbackMessage = 'Prompt API endpoint was not found on this deployment.';
      } else if (response.status >= 500) {
        fallbackMessage = 'Server error while generating prompt. Please try again shortly.';
      }
      const errMsg = typeof data?.error === 'string' && data.error ? data.error : fallbackMessage;
      throw new ApiError(
        errMsg,
        response.status,
        typeof data?.code === 'string' ? data.code : undefined
      );
    }
    return data as T;
  };

  try {
    return await attempt();
  } catch (err) {
    if (
      retryOnBusy &&
      err instanceof ApiError &&
      err.status === 503 &&
      err.code === 'SERVICE_BUSY'
    ) {
      await new Promise((r) => setTimeout(r, 1200));
      return await attempt();
    }
    throw err;
  }
}

export function generateImageToPrompt(params: {
  imageBase64: string;
  mimeType: string;
  mode: GenerationMode;
  modelFormat: ModelFormat;
  language: PromptLanguage;
}): Promise<PromptResult> {
  return postJson<PromptResult>('/api/image-to-prompt', params, true);
}

export function generateTextToPrompt(params: {
  inputText: string;
  mode: GenerationMode;
  modelFormat: ModelFormat;
  style: string;
  language: PromptLanguage;
}): Promise<PromptResult> {
  return postJson<PromptResult>('/api/text-to-prompt', params, true);
}

export function customizePrompt(params: {
  currentPrompt: string;
  action: CustomizeAction;
  customDetail?: string;
  mode: GenerationMode;
  modelFormat: ModelFormat;
  language: PromptLanguage;
}): Promise<{ prompt: string; negativePrompt: string }> {
  return postJson<{ prompt: string; negativePrompt: string }>('/api/customize-prompt', params, true);
}

export function fetchImageFromUrl(url: string): Promise<{
  base64: string;
  mimeType: string;
  fileName: string;
}> {
  return postJson('/api/fetch-image-url', { url });
}

export function submitFeedback(params: {
  type: 'feedback' | 'bug' | 'feature';
  rating: number;
  name: string;
  email: string;
  message: string;
}): Promise<{ ok: boolean; id: string; message: string }> {
  return postJson('/api/feedback', params);
}

export function submitContactForm(params: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<{ ok: boolean; message: string }> {
  return postJson('/api/contact', params);
}

const ACCEPTED_IMAGE_MIME = new Set(['image/png', 'image/jpeg', 'image/jpg', 'image/webp']);

export function isSupportedImageFile(file: File): boolean {
  const mime = (file.type || '').toLowerCase();
  if (ACCEPTED_IMAGE_MIME.has(mime)) return true;
  if (!mime && /\.(png|jpe?g|webp)$/i.test(file.name)) return true;
  return false;
}

export async function optimizeImagePayload(
  dataUrl: string,
  mimeType: string,
  maxDim = 1440
): Promise<{ dataUrl: string; base64: string; mimeType: string }> {
  const rawMatch = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!rawMatch) {
    throw new Error('Invalid image file encoding.');
  }
  const normalizedMime = (mimeType || rawMatch[1]).toLowerCase() === 'image/jpg'
    ? 'image/jpeg'
    : (mimeType || rawMatch[1]).toLowerCase();
  const rawBase64 = rawMatch[2];

  // Skip re-encoding if already lightweight (< ~650 KB)
  if (rawBase64.length < 900_000) {
    return { dataUrl, base64: rawBase64, mimeType: normalizedMime };
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const encodeAt = (dim: number, quality: number) => {
        const scale = largestSide > dim ? dim / largestSide : 1;
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) return null;
        ctx.drawImage(img, 0, 0, targetW, targetH);
        const outMime = normalizedMime === 'image/webp' ? 'image/webp' : 'image/jpeg';
        const url = canvas.toDataURL(outMime, quality);
        const match = url.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
        return match
          ? { dataUrl: url, mimeType: match[1].toLowerCase(), base64: match[2] }
          : null;
      };

      const largestSide = Math.max(img.width, img.height);
      try {
        let opt = encodeAt(maxDim, 0.85);
        if (opt && opt.base64.length > 2_400_000) {
          opt = encodeAt(1120, 0.78) || opt;
        }
        if (opt && opt.base64.length < rawBase64.length) {
          resolve(opt);
          return;
        }
      } catch {
        // Fallback to original if canvas export fails
      }
      resolve({ dataUrl, base64: rawBase64, mimeType: normalizedMime });
    };
    img.onerror = () => resolve({ dataUrl, base64: rawBase64, mimeType: normalizedMime });
    img.src = dataUrl;
  });
}

export function fileToDataUrl(
  file: File,
  optimize = true
): Promise<{ dataUrl: string; base64: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = async () => {
      const dataUrl = String(reader.result || '');
      const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
      if (!match) {
        reject(new Error('Invalid image file encoding.'));
        return;
      }
      const mime = match[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : match[1].toLowerCase();
      if (!optimize) {
        resolve({ dataUrl, mimeType: mime, base64: match[2] });
        return;
      }
      try {
        const optimized = await optimizeImagePayload(dataUrl, mime);
        resolve(optimized);
      } catch {
        resolve({ dataUrl, mimeType: mime, base64: match[2] });
      }
    };
    reader.readAsDataURL(file);
  });
}

export async function createCompressedThumbnail(dataUrl: string, maxDim = 420): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      try {
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      } catch {
        resolve(dataUrl);
      }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

export async function localAssetUrlToImageData(
  assetUrl: string
): Promise<{ dataUrl: string; base64: string; mimeType: string }> {
  const res = await fetch(assetUrl);
  if (!res.ok) {
    throw new Error('Could not load sample image.');
  }
  const blob = await res.blob();
  const file = new File([blob], 'sample.jpg', { type: blob.type || 'image/jpeg' });
  return fileToDataUrl(file);
}

export function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
