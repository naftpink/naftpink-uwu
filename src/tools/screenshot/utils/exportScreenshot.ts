import { saveAs } from 'file-saver';
import { toBlob } from 'html-to-image';

function nextPaint(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => resolve());
    });
  });
}

async function captureMockupBlob(node: HTMLElement, width: number, height: number): Promise<Blob> {
  if ('fonts' in document) {
    await document.fonts.ready;
  }
  await nextPaint();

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
    throw new Error('Failed to render mockup PNG');
  }

  return blob;
}

export async function downloadScreenshotPng(
  node: HTMLElement,
  width: number,
  height: number,
  sourceName: string,
): Promise<void> {
  const blob = await captureMockupBlob(node, width, height);
  const baseName = sourceName.replace(/\.[^.]+$/, '') || 'screenshot';
  saveAs(blob, `${baseName}-mockup.png`);
}

export async function copyScreenshotPngToClipboard(
  node: HTMLElement,
  width: number,
  height: number,
): Promise<void> {
  if (!navigator.clipboard || typeof ClipboardItem === 'undefined') {
    throw new Error('Clipboard image copy is not supported in this browser');
  }
  const blob = await captureMockupBlob(node, width, height);
  await navigator.clipboard.write([
    new ClipboardItem({
      'image/png': blob,
    }),
  ]);
}
