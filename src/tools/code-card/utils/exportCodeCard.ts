import { saveAs } from 'file-saver';
import { GIFEncoder, applyPalette, quantize } from 'gifenc';
import { toBlob, toCanvas } from 'html-to-image';
import type { GifFps, GifFrameOverride } from '../types';

function nextPaint(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => resolve());
    });
  });
}

function getBaseFilename(filename: string): string {
  const cleaned = filename.trim().replace(/\.[^.]+$/, '');
  return cleaned || 'code-card';
}

async function capturePngBlob2x(node: HTMLElement): Promise<Blob> {
  if ('fonts' in document) {
    await document.fonts.ready;
  }
  await nextPaint();

  const blob = await toBlob(node, {
    pixelRatio: 2,
    cacheBust: true,
    style: {
      transform: 'none',
      margin: '0',
    },
  });

  if (!blob) {
    throw new Error('Failed to render 2x PNG');
  }
  return blob;
}

export async function downloadCodeCardPng(node: HTMLElement, filename: string): Promise<void> {
  const blob = await capturePngBlob2x(node);
  saveAs(blob, `${getBaseFilename(filename)}-2x.png`);
}

export async function copyCodeCardPng(node: HTMLElement): Promise<void> {
  if (!navigator.clipboard || typeof ClipboardItem === 'undefined') {
    throw new Error('Clipboard image copy is not supported in this browser');
  }
  const blob = await capturePngBlob2x(node);
  await navigator.clipboard.write([
    new ClipboardItem({
      'image/png': blob,
    }),
  ]);
}

export async function downloadCodeCardGif(options: {
  frames: GifFrameOverride[];
  fps: GifFps;
  filename: string;
  applyFrameOverride: (frame: GifFrameOverride | null) => void;
  getExportNode: () => HTMLElement | null;
  onProgress?: (current: number, total: number) => void;
}): Promise<void> {
  const { frames, fps, filename, applyFrameOverride, getExportNode, onProgress } = options;

  if ('fonts' in document) {
    await document.fonts.ready;
  }

  const gif = GIFEncoder();
  const baseDelayMs = Math.round(1000 / fps);
  let targetWidth = 0;
  let targetHeight = 0;

  try {
    for (let i = 0; i < frames.length; i += 1) {
      const frame = frames[i];
      if (!frame) continue;

      onProgress?.(i + 1, frames.length);
      applyFrameOverride(frame);
      await nextPaint();

      const node = getExportNode();
      if (!node) {
        throw new Error('Export canvas node is not mounted');
      }

      const canvas = await toCanvas(node, {
        pixelRatio: 1,
        cacheBust: true,
        style: {
          transform: 'none',
          margin: '0',
        },
      });

      if (i === 0) {
        targetWidth = canvas.width;
        targetHeight = canvas.height;
      }

      // Ensure every frame shares exact dimensions with frame 0
      let workCanvas = canvas;
      if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
        workCanvas = document.createElement('canvas');
        workCanvas.width = targetWidth;
        workCanvas.height = targetHeight;
        const wCtx = workCanvas.getContext('2d');
        if (wCtx) {
          wCtx.fillStyle = '#0D1117';
          wCtx.fillRect(0, 0, targetWidth, targetHeight);
          wCtx.drawImage(canvas, 0, 0);
        }
      }

      const ctx = workCanvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) {
        throw new Error('Could not read frame canvas pixels');
      }

      const { data } = ctx.getImageData(0, 0, targetWidth, targetHeight);
      const palette = quantize(data, 256);
      const indexed = applyPalette(data, palette);
      const delay = baseDelayMs * (frame.holdMultiplier ?? 1);

      gif.writeFrame(indexed, targetWidth, targetHeight, {
        palette,
        delay,
        repeat: 0,
      });
    }

    gif.finish();
    const bytes = gif.bytes();
    const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'image/gif' });
    const url = URL.createObjectURL(blob);
    try {
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `${getBaseFilename(filename)}.gif`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
    } finally {
      URL.revokeObjectURL(url);
    }
  } finally {
    applyFrameOverride(null);
  }
}
