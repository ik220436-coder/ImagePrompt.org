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

async function postJson<T>(url: string, body: Record<string, unknown>): Promise<T> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(
      data?.error || 'Request could not be completed. Please try again.',
      response.status,
      data?.code
    );
  }
  return data as T;
}

export function generateImageToPrompt(params: {
  imageBase64: string;
  mimeType: string;
  mode: GenerationMode;
  modelFormat: ModelFormat;
  language: PromptLanguage;
}): Promise<PromptResult> {
  return postJson<PromptResult>('/api/image-to-prompt', params);
}

export function generateTextToPrompt(params: {
  inputText: string;
  mode: GenerationMode;
  modelFormat: ModelFormat;
  style: string;
  language: PromptLanguage;
}): Promise<PromptResult> {
  return postJson<PromptResult>('/api/text-to-prompt', params);
}

export function customizePrompt(params: {
  currentPrompt: string;
  action: CustomizeAction;
  customDetail?: string;
  mode: GenerationMode;
  modelFormat: ModelFormat;
  language: PromptLanguage;
}): Promise<{ prompt: string; negativePrompt: string }> {
  return postJson<{ prompt: string; negativePrompt: string }>('/api/customize-prompt', params);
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

export function fileToDataUrl(file: File): Promise<{ dataUrl: string; base64: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
      if (!match) {
        reject(new Error('Invalid image file encoding.'));
        return;
      }
      resolve({
        dataUrl,
        mimeType: match[1].toLowerCase(),
        base64: match[2],
      });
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
