import { saveAs } from 'file-saver';
import type { SvgColorMode, SvgPngSize } from '../types';

export interface ProcessedSvgResult {
  svg: string;
  viewBox: string;
  aspectRatio: number;
  originalBytes: number;
  outputBytes: number;
  error: string | null;
}

const DISALLOWED_TAGS = new Set([
  'script',
  'foreignobject',
  'iframe',
  'object',
  'embed',
  'audio',
  'video',
]);

const GEOMETRY_TAGS = new Set([
  'path',
  'circle',
  'rect',
  'line',
  'polyline',
  'polygon',
  'ellipse',
  'text',
  'tspan',
]);

function getForcedColorValue(mode: SvgColorMode): string | null {
  switch (mode) {
    case 'currentColor':
      return 'currentColor';
    case 'pink':
      return '#FF2E7E';
    case 'white':
      return '#FFFFFF';
    case 'original':
      return null;
  }
}

function sanitizeElementTree(root: Element, minify: boolean, forcedColor: string | null): void {
  const toRemove: ChildNode[] = [];

  for (const node of Array.from(root.childNodes)) {
    if (node.nodeType === Node.COMMENT_NODE) {
      if (minify) toRemove.push(node);
      continue;
    }

    if (node.nodeType !== Node.ELEMENT_NODE) {
      continue;
    }

    const el = node as Element;
    const tagLower = el.tagName.toLowerCase();

    if (DISALLOWED_TAGS.has(tagLower) || (minify && tagLower === 'metadata')) {
      toRemove.push(node);
      continue;
    }

    // Strip dangerous attributes (event handlers & javascript: URLs)
    for (const attr of Array.from(el.attributes)) {
      const nameLower = attr.name.toLowerCase();
      if (nameLower.startsWith('on')) {
        el.removeAttribute(attr.name);
        continue;
      }
      if (
        (nameLower === 'href' || nameLower === 'xlink:href') &&
        attr.value.trim().toLowerCase().startsWith('javascript:')
      ) {
        el.removeAttribute(attr.name);
        continue;
      }
      if (
        minify &&
        (nameLower.startsWith('inkscape:') ||
          nameLower.startsWith('sodipodi:') ||
          nameLower === 'data-name')
      ) {
        el.removeAttribute(attr.name);
      }
    }

    if (forcedColor) {
      const fill = el.getAttribute('fill');
      const stroke = el.getAttribute('stroke');
      if (fill && fill !== 'none' && !fill.startsWith('url(')) {
        el.setAttribute('fill', forcedColor);
      }
      if (stroke && stroke !== 'none' && !stroke.startsWith('url(')) {
        el.setAttribute('stroke', forcedColor);
      }
    }

    sanitizeElementTree(el, minify, forcedColor);
  }

  for (const node of toRemove) {
    root.removeChild(node);
  }
}

function parseAspectRatioFromViewBox(viewBox: string): number {
  const parts = viewBox
    .trim()
    .split(/[\s,]+/)
    .map((n) => Number.parseFloat(n));
  const w = parts[2];
  const h = parts[3];
  if (w && h && w > 0 && h > 0) {
    return w / h;
  }
  return 1;
}

export function processSvgMarkup(
  rawSvg: string,
  colorMode: SvgColorMode,
  minify: boolean,
): ProcessedSvgResult {
  const originalBytes = new TextEncoder().encode(rawSvg).length;
  const trimmed = rawSvg.trim();

  if (!trimmed) {
    return {
      svg: '',
      viewBox: '0 0 24 24',
      aspectRatio: 1,
      originalBytes,
      outputBytes: 0,
      error: 'Paste or drop an SVG to preview',
    };
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(trimmed, 'image/svg+xml');
  const parserError = doc.querySelector('parsererror');
  const svgEl = doc.documentElement;

  if (parserError || !svgEl || svgEl.tagName.toLowerCase() !== 'svg') {
    return {
      svg: '',
      viewBox: '0 0 24 24',
      aspectRatio: 1,
      originalBytes,
      outputBytes: 0,
      error: 'Invalid SVG XML markup',
    };
  }

  // Strip unsafe root attributes
  for (const attr of Array.from(svgEl.attributes)) {
    if (attr.name.toLowerCase().startsWith('on')) {
      svgEl.removeAttribute(attr.name);
    }
  }

  if (!svgEl.getAttribute('xmlns')) {
    svgEl.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  }

  // Ensure viewBox exists so previews & PNG exports scale cleanly
  let viewBox = svgEl.getAttribute('viewBox') ?? '';
  if (!viewBox) {
    const w = Number.parseFloat(svgEl.getAttribute('width') ?? '24') || 24;
    const h = Number.parseFloat(svgEl.getAttribute('height') ?? '24') || 24;
    viewBox = `0 0 ${w} ${h}`;
    svgEl.setAttribute('viewBox', viewBox);
  }

  const forcedColor = getForcedColorValue(colorMode);
  if (forcedColor) {
    const rootFill = svgEl.getAttribute('fill');
    const rootStroke = svgEl.getAttribute('stroke');
    if (rootFill && rootFill !== 'none') {
      svgEl.setAttribute('fill', forcedColor);
    }
    if (rootStroke && rootStroke !== 'none') {
      svgEl.setAttribute('stroke', forcedColor);
    }
    // If neither root nor any child specifies fill/stroke, apply fill on root
    const hasExplicitColor =
      Boolean(rootFill && rootFill !== 'none') ||
      Boolean(rootStroke && rootStroke !== 'none') ||
      Array.from(svgEl.querySelectorAll('*')).some((child) => {
        if (!GEOMETRY_TAGS.has(child.tagName.toLowerCase())) return false;
        const f = child.getAttribute('fill');
        const s = child.getAttribute('stroke');
        return Boolean((f && f !== 'none') || (s && s !== 'none'));
      });
    if (!hasExplicitColor) {
      svgEl.setAttribute('fill', forcedColor);
    }
  }

  sanitizeElementTree(svgEl, minify, forcedColor);

  const serializer = new XMLSerializer();
  let serialized = serializer.serializeToString(svgEl);

  if (minify) {
    serialized = serialized
      .replace(/>\s+</g, '><')
      .replace(/\s{2,}/g, ' ')
      .replace(/\s+\/>/g, '/>')
      .trim();
  }

  return {
    svg: serialized,
    viewBox,
    aspectRatio: parseAspectRatioFromViewBox(viewBox),
    originalBytes,
    outputBytes: new TextEncoder().encode(serialized).length,
    error: null,
  };
}

const SVG_TO_JSX_ATTRS: Record<string, string> = {
  class: 'className',
  'stroke-width': 'strokeWidth',
  'stroke-linecap': 'strokeLinecap',
  'stroke-linejoin': 'strokeLinejoin',
  'stroke-dasharray': 'strokeDasharray',
  'stroke-dashoffset': 'strokeDashoffset',
  'stroke-miterlimit': 'strokeMiterlimit',
  'stroke-opacity': 'strokeOpacity',
  'fill-rule': 'fillRule',
  'fill-opacity': 'fillOpacity',
  'clip-rule': 'clipRule',
  'clip-path': 'clipPath',
  'stop-color': 'stopColor',
  'stop-opacity': 'stopOpacity',
  'font-family': 'fontFamily',
  'font-size': 'fontSize',
  'font-weight': 'fontWeight',
  'text-anchor': 'textAnchor',
  'xlink:href': 'xlinkHref',
  'xml:space': 'xmlSpace',
};

function sanitizeComponentName(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_]/g, '');
  if (!cleaned) return 'CustomIcon';
  const first = cleaned[0] ?? 'C';
  return `${first.toUpperCase()}${cleaned.slice(1)}`;
}

export function buildReactTsxComponent(processedSvg: string, componentName: string): string {
  const safeName = sanitizeComponentName(componentName);
  let jsxBody = processedSvg;

  for (const [svgAttr, jsxAttr] of Object.entries(SVG_TO_JSX_ATTRS)) {
    const regex = new RegExp(`\\b${svgAttr}=`, 'g');
    jsxBody = jsxBody.replace(regex, `${jsxAttr}=`);
  }

  // Spread props on opening <svg ...> tag
  jsxBody = jsxBody.replace(/<svg\b([^>]*)>/, '<svg$1 {...props}>');

  return [
    "import type { SVGProps } from 'react';",
    '',
    `export function ${safeName}(props: SVGProps<SVGSVGElement>) {`,
    '  return (',
    `    ${jsxBody}`,
    '  );',
    '}',
    '',
  ].join('\n');
}

export async function exportSvgAsTransparentPng(
  processedSvg: string,
  aspectRatio: number,
  size: SvgPngSize,
  componentName: string,
): Promise<void> {
  const width = aspectRatio >= 1 ? size : Math.max(1, Math.round(size * aspectRatio));
  const height = aspectRatio >= 1 ? Math.max(1, Math.round(size / aspectRatio)) : size;

  // Inject explicit width/height attributes onto root <svg> for crisp rasterization
  const parser = new DOMParser();
  const doc = parser.parseFromString(processedSvg, 'image/svg+xml');
  const svgEl = doc.documentElement;
  svgEl.setAttribute('width', String(width));
  svgEl.setAttribute('height', String(height));

  // If currentColor is used, resolve it to #F8FAFC in standalone PNG export
  const finalSvg = new XMLSerializer().serializeToString(svgEl).replace(/currentColor/g, '#F8FAFC');

  const svgBlob = new Blob([finalSvg], { type: 'image/svg+xml;charset=utf-8' });
  const svgUrl = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Failed to rasterize SVG'));
      el.src = svgUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D canvas context');
    }

    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    const pngBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to encode transparent PNG'));
      }, 'image/png');
    });

    const slug = sanitizeComponentName(componentName)
      .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
      .toLowerCase();
    saveAs(pngBlob, `${slug}-${width}x${height}.png`);
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
}
