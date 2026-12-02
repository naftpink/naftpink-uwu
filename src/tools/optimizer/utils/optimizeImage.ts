import { saveAs } from 'file-saver';
import JSZip from 'jszip';
import { FORMAT_SPECS, type OptimizedImageItem, type OutputFormat } from '../types';

export interface ReencodeResult {
  blob: Blob;
  width: number;
  height: number;
}

function loadHtmlImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Unsupported or corrupted image'));
    };
    img.src = url;
  });
}

/**
 * Re-encodes an image via the browser Canvas API.
 * Drawing to a fresh canvas automatically strips all EXIF, GPS, XMP, and IPTC metadata.
 */
export async function optimizeAndStripExif(
  file: File,
  format: OutputFormat,
  qualityPercent: number,
): Promise<ReencodeResult> {
  const spec = FORMAT_SPECS[format];
  const quality = Math.min(1, Math.max(0.1, qualityPercent / 100));

  let width = 0;
  let height = 0;
  let bitmap: ImageBitmap | null = null;
  let htmlImg: HTMLImageElement | null = null;

  if (typeof createImageBitmap === 'function') {
    try {
      bitmap = await createImageBitmap(file);
      width = bitmap.width;
      height = bitmap.height;
    } catch {
      htmlImg = await loadHtmlImage(file);
      width = htmlImg.naturalWidth;
      height = htmlImg.naturalHeight;
    }
  } else {
    htmlImg = await loadHtmlImage(file);
    width = htmlImg.naturalWidth;
    height = htmlImg.naturalHeight;
  }

  try {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D canvas context');
    }

    if (format === 'jpeg') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);
    }

    if (bitmap) {
      ctx.drawImage(bitmap, 0, 0, width, height);
    } else if (htmlImg) {
      ctx.drawImage(htmlImg, 0, 0, width, height);
    }

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (result) => {
          if (result) {
            resolve(result);
          } else {
            reject(new Error(`Failed to encode as ${spec.label}`));
          }
        },
        spec.mimeType,
        format === 'png' ? undefined : quality,
      );
    });

    return { blob, width, height };
  } finally {
    bitmap?.close();
  }
}

export function buildOutputFileName(originalName: string, format: OutputFormat): string {
  const base = originalName.replace(/\.[^.]+$/, '') || 'image';
  return `${base}.${FORMAT_SPECS[format].extension}`;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}

export function computeSavingsPercent(originalBytes: number, newBytes: number): number {
  if (originalBytes <= 0) return 0;
  return Math.round(((originalBytes - newBytes) / originalBytes) * 100);
}

export function downloadSingleOptimized(item: OptimizedImageItem): void {
  if (!item.outputBlob) return;
  saveAs(item.outputBlob, item.outputName);
}

export async function downloadAllOptimizedZip(items: OptimizedImageItem[]): Promise<number> {
  const ready = items.filter((item) => item.status === 'done' && item.outputBlob !== null);
  if (ready.length === 0) return 0;

  const zip = new JSZip();
  const usedNames = new Map<string, number>();

  for (const item of ready) {
    if (!item.outputBlob) continue;
    const count = usedNames.get(item.outputName) ?? 0;
    usedNames.set(item.outputName, count + 1);

    let fileName = item.outputName;
    if (count > 0) {
      const dotIdx = fileName.lastIndexOf('.');
      fileName =
        dotIdx > 0
          ? `${fileName.slice(0, dotIdx)}-${count + 1}${fileName.slice(dotIdx)}`
          : `${fileName}-${count + 1}`;
    }
    zip.file(fileName, item.outputBlob);
  }

  const zipBlob = await zip.generateAsync({ type: 'blob' });
  saveAs(zipBlob, `uwu-optimized-${ready.length}-images.zip`);
  return ready.length;
}
