import { saveAs } from 'file-saver';
import { toBlob } from 'html-to-image';
import JSZip from 'jszip';
import { ASPECT_RATIOS, type AspectRatioKey } from '../types';

function nextPaint(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => resolve());
    });
  });
}

async function waitForImages(node: HTMLElement): Promise<void> {
  const images = Array.from(node.querySelectorAll('img'));
  await Promise.all(
    images.map(async (img) => {
      if (img.complete && img.naturalWidth > 0) {
        if (typeof img.decode === 'function') {
          await img.decode().catch(() => {});
        }
        return;
      }
      await new Promise<void>((resolve) => {
        const done = () => resolve();
        img.addEventListener('load', done, { once: true });
        img.addEventListener('error', done, { once: true });
      });
    }),
  );
}

async function captureNativeSlideBlob(
  node: HTMLElement,
  aspectRatio: AspectRatioKey,
): Promise<Blob> {
  if ('fonts' in document) {
    await document.fonts.ready;
  }
  await nextPaint();
  await waitForImages(node);
  await nextPaint();

  const { width, height } = ASPECT_RATIOS[aspectRatio];

  const blob = await toBlob(node, {
    width,
    height,
    pixelRatio: 1,
    cacheBust: true,
    backgroundColor: '#0D1117',
    style: {
      transform: 'none',
      margin: '0',
    },
  });

  if (!blob) {
    throw new Error('Failed to render slide PNG blob');
  }

  return blob;
}

export async function exportSingleSlidePng(
  node: HTMLElement,
  slideNumber: number,
  aspectRatio: AspectRatioKey,
): Promise<void> {
  const blob = await captureNativeSlideBlob(node, aspectRatio);
  const padded = String(slideNumber).padStart(2, '0');
  const ratioSlug = aspectRatio.replace(':', 'x');
  saveAs(blob, `uwu-slide-${padded}-${ratioSlug}.png`);
}

export async function exportAllSlidesZip(options: {
  slideCount: number;
  aspectRatio: AspectRatioKey;
  renderSlideIndex: (index: number) => void;
  getExportNode: () => HTMLElement | null;
  onProgress?: (current: number, total: number) => void;
}): Promise<void> {
  const { slideCount, aspectRatio, renderSlideIndex, getExportNode, onProgress } = options;
  const zip = new JSZip();
  const ratioSlug = aspectRatio.replace(':', 'x');

  for (let i = 0; i < slideCount; i += 1) {
    renderSlideIndex(i);
    await nextPaint();

    const node = getExportNode();
    if (!node) {
      throw new Error('Export canvas node is not mounted');
    }

    onProgress?.(i + 1, slideCount);
    const blob = await captureNativeSlideBlob(node, aspectRatio);
    const padded = String(i + 1).padStart(2, '0');
    zip.file(`slide-${padded}.png`, blob);
  }

  const zipBlob = await zip.generateAsync({ type: 'blob' });
  saveAs(zipBlob, `uwu-slides-${ratioSlug}.zip`);
}
