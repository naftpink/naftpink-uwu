import type { SlideData, TextSegment } from '../types';

/**
 * Parses inline `*accent*` segments within a headline string.
 * Supports escaped `\*` to render a literal asterisk.
 */
export function parseInlineAccents(input: string): TextSegment[] {
  const segments: TextSegment[] = [];
  let buffer = '';
  let inAccent = false;

  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
    const next = input[i + 1];

    if (ch === '\\' && next === '*') {
      buffer += '*';
      i += 1;
      continue;
    }

    if (ch === '*') {
      if (inAccent) {
        if (buffer.length > 0) {
          segments.push({ text: buffer, accent: true });
          buffer = '';
        }
        inAccent = false;
      } else {
        // Only open accent if there is a matching closing unescaped `*`
        let hasClosing = false;
        for (let j = i + 1; j < input.length; j += 1) {
          if (input[j] === '\\' && input[j + 1] === '*') {
            j += 1;
            continue;
          }
          if (input[j] === '*') {
            hasClosing = true;
            break;
          }
        }

        if (hasClosing) {
          if (buffer.length > 0) {
            segments.push({ text: buffer, accent: false });
            buffer = '';
          }
          inAccent = true;
        } else {
          buffer += ch;
        }
      }
      continue;
    }

    buffer += ch;
  }

  if (buffer.length > 0) {
    segments.push({ text: buffer, accent: inAccent });
  }

  return segments;
}

/**
 * Splits a markdown/plain-text deck into slides using `---` separator lines.
 */
export function parseDeck(markdown: string): SlideData[] {
  const normalized = markdown.replace(/\r\n/g, '\n');
  const rawBlocks = normalized.split(/^[ \t]*---[ \t]*$/m);

  const slides: SlideData[] = rawBlocks.map((block, index) => {
    const lines = block
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    const rawHeadline = lines[0] ?? '';
    const headline = rawHeadline.replace(/^#{1,6}\s+/, '');
    const subtitle = lines.slice(1).join('\n');

    return {
      index,
      raw: block,
      headline,
      headlineSegments: parseInlineAccents(headline),
      subtitle,
    };
  });

  if (slides.length === 0) {
    return [
      {
        index: 0,
        raw: '',
        headline: '',
        headlineSegments: [],
        subtitle: '',
      },
    ];
  }

  return slides;
}

/**
 * Determines which slide index a textarea cursor offset currently sits inside.
 */
export function getSlideIndexFromCursor(markdown: string, cursorOffset: number): number {
  const beforeCursor = markdown.slice(0, Math.max(0, cursorOffset)).replace(/\r\n/g, '\n');
  const matches = beforeCursor.match(/^[ \t]*---[ \t]*$/gm);
  return matches ? matches.length : 0;
}

/**
 * Updates a single slide block (headline + optional subtitle) inside the `---`-delimited deck markdown.
 */
export function updateSlideInMarkdown(
  markdown: string,
  slideIndex: number,
  headline: string,
  subtitle: string,
): string {
  const normalized = markdown.replace(/\r\n/g, '\n');
  const blocks = normalized.split(/^[ \t]*---[ \t]*$/m);
  if (slideIndex < 0 || slideIndex >= blocks.length) return markdown;

  const cleanHeadline = headline.replace(/\r?\n/g, ' ').trim();
  const cleanSubtitle = subtitle.replace(/\r\n/g, '\n').trim();
  blocks[slideIndex] = cleanSubtitle ? `${cleanHeadline}\n${cleanSubtitle}` : cleanHeadline;

  return blocks.map((b) => b.trim()).join('\n---\n');
}

/**
 * Removes a slide block by index (keeps at least 1 slide).
 */
export function removeSlideFromMarkdown(markdown: string, slideIndex: number): string {
  const normalized = markdown.replace(/\r\n/g, '\n');
  const blocks = normalized.split(/^[ \t]*---[ \t]*$/m);
  if (blocks.length <= 1 || slideIndex < 0 || slideIndex >= blocks.length) {
    return markdown;
  }
  blocks.splice(slideIndex, 1);
  return blocks.map((b) => b.trim()).join('\n---\n');
}
