import { GIFEncoder, applyPalette, quantize } from 'gifenc';
import type { EncodedGifResult, VideoGifFps, VideoMaxWidth } from '../types';

export interface VideoEncodeProgress {
  currentFrame: number;
  totalFrames: number;
  percent: number;
}

function waitForLoadedData(video: HTMLVideoElement): Promise<void> {
  if (video.readyState >= 2) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const onLoaded = () => {
      cleanup();
      resolve();
    };
    const onError = () => {
      cleanup();
      reject(new Error('Could not decode video stream'));
    };
    const cleanup = () => {
      video.removeEventListener('loadeddata', onLoaded);
      video.removeEventListener('error', onError);
    };
    video.addEventListener('loadeddata', onLoaded);
    video.addEventListener('error', onError);
  });
}

function seekVideoTo(video: HTMLVideoElement, timeSec: number): Promise<void> {
  const clamped = Math.max(0, Math.min(video.duration || 0, timeSec));
  if (Math.abs(video.currentTime - clamped) < 0.004 && video.readyState >= 2) {
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    const onSeeked = () => {
      cleanup();
      resolve();
    };
    const onError = () => {
      cleanup();
      reject(new Error('Video frame seek failed'));
    };
    const cleanup = () => {
      video.removeEventListener('seeked', onSeeked);
      video.removeEventListener('error', onError);
    };
    video.addEventListener('seeked', onSeeked);
    video.addEventListener('error', onError);
    video.currentTime = clamped;
  });
}

function yieldToMainThread(): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, 0);
  });
}

export async function encodeVideoToGif(options: {
  videoUrl: string;
  startTime: number;
  endTime: number;
  maxWidth: VideoMaxWidth;
  fps: VideoGifFps;
  signal?: AbortSignal;
  onProgress?: (progress: VideoEncodeProgress) => void;
}): Promise<EncodedGifResult> {
  const { videoUrl, startTime, endTime, maxWidth, fps, signal, onProgress } = options;

  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.preload = 'auto';
  video.src = videoUrl;

  try {
    await waitForLoadedData(video);

    if (signal?.aborted) {
      throw new DOMException('Encoding cancelled', 'AbortError');
    }

    const srcWidth = video.videoWidth;
    const srcHeight = video.videoHeight;
    if (!srcWidth || !srcHeight) {
      throw new Error('Video has invalid dimensions');
    }

    const outWidth = Math.min(srcWidth, maxWidth);
    const outHeight = Math.max(2, Math.round((srcHeight * outWidth) / srcWidth));

    const canvas = document.createElement('canvas');
    canvas.width = outWidth;
    canvas.height = outHeight;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) {
      throw new Error('Could not initialize 2D canvas context');
    }

    const safeStart = Math.max(0, Math.min(startTime, video.duration));
    const safeEnd = Math.max(safeStart + 0.1, Math.min(endTime, video.duration));
    const clipDuration = Math.max(0.1, safeEnd - safeStart);
    const totalFrames = Math.max(1, Math.round(clipDuration * fps));
    const delayMs = Math.round(1000 / fps);

    const gif = GIFEncoder();

    for (let i = 0; i < totalFrames; i += 1) {
      if (signal?.aborted) {
        throw new DOMException('Encoding cancelled', 'AbortError');
      }

      const timestamp = safeStart + i / fps;
      await seekVideoTo(video, Math.min(timestamp, Math.max(safeStart, safeEnd - 0.01)));
      ctx.drawImage(video, 0, 0, outWidth, outHeight);

      const { data } = ctx.getImageData(0, 0, outWidth, outHeight);
      const palette = quantize(data, 256);
      const indexed = applyPalette(data, palette);

      gif.writeFrame(indexed, outWidth, outHeight, {
        palette,
        delay: delayMs,
        repeat: 0,
      });

      onProgress?.({
        currentFrame: i + 1,
        totalFrames,
        percent: Math.round(((i + 1) / totalFrames) * 100),
      });

      await yieldToMainThread();
    }

    gif.finish();
    const bytes = gif.bytes();
    const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'image/gif' });

    return {
      blob,
      width: outWidth,
      height: outHeight,
      frameCount: totalFrames,
      size: blob.size,
    };
  } finally {
    video.pause();
    video.removeAttribute('src');
    video.load();
  }
}

export function downloadGifBlob(blob: Blob, sourceName: string): void {
  const baseName = sourceName.replace(/\.[^.]+$/, '') || 'recording';
  const url = URL.createObjectURL(blob);
  try {
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${baseName}-loop.gif`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function formatTimecode(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = Math.floor(safe % 60);
  const tenths = Math.floor((safe % 1) * 10);
  return `${mins}:${String(secs).padStart(2, '0')}.${tenths}`;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}
