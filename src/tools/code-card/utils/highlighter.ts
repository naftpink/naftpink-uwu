import { type HighlighterCore, createHighlighterCore } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';
import type {
  CardDisplayMode,
  CodeLanguage,
  DiffLineKind,
  GifFrameOverride,
  HighlightedLine,
} from '../types';

const THEME_NAME = 'github-dark-default';

const LANG_IMPORTERS: Record<CodeLanguage, () => Promise<unknown>> = {
  typescript: () => import('shiki/langs/typescript.mjs'),
  javascript: () => import('shiki/langs/javascript.mjs'),
  rust: () => import('shiki/langs/rust.mjs'),
  cpp: () => import('shiki/langs/cpp.mjs'),
  python: () => import('shiki/langs/python.mjs'),
  bash: () => import('shiki/langs/bash.mjs'),
  json: () => import('shiki/langs/json.mjs'),
  diff: () => import('shiki/langs/diff.mjs'),
};

let highlighterPromise: Promise<HighlighterCore> | null = null;
const loadedLanguages = new Set<CodeLanguage>();

async function getHighlighter(language: CodeLanguage): Promise<HighlighterCore> {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighterCore({
      themes: [import('shiki/themes/github-dark-default.mjs')],
      langs: [],
      engine: createJavaScriptRegexEngine(),
    });
  }

  const highlighter = await highlighterPromise;

  if (!loadedLanguages.has(language)) {
    const mod = await LANG_IMPORTERS[language]();
    await highlighter.loadLanguage(mod as Parameters<HighlighterCore['loadLanguage']>[0]);
    loadedLanguages.add(language);
  }

  return highlighter;
}

function classifyDiffLine(rawLine: string): { kind: DiffLineKind; cleanLine: string } {
  if (rawLine.startsWith('+') && !rawLine.startsWith('+++')) {
    return { kind: 'added', cleanLine: rawLine.slice(1) };
  }
  if (rawLine.startsWith('-') && !rawLine.startsWith('---')) {
    return { kind: 'removed', cleanLine: rawLine.slice(1) };
  }
  return { kind: 'context', cleanLine: rawLine };
}

export async function tokenizeCodeLines(
  code: string,
  language: CodeLanguage,
  mode: CardDisplayMode,
): Promise<HighlightedLine[]> {
  const normalized = code.replace(/\r\n/g, '\n');
  const rawLines = normalized.split('\n');

  const diffMeta = rawLines.map((line) =>
    mode === 'diff' ? classifyDiffLine(line) : { kind: 'context' as DiffLineKind, cleanLine: line },
  );

  // Strip +/- prefixes before Shiki tokenization when highlighting a non-diff language in diff mode
  const sourceForShiki =
    mode === 'diff' && language !== 'diff'
      ? diffMeta.map((item) => item.cleanLine).join('\n')
      : normalized;

  const highlighter = await getHighlighter(language);
  const { tokens } = highlighter.codeToTokens(sourceForShiki, {
    lang: language,
    theme: THEME_NAME,
  });

  return rawLines.map((_, idx) => ({
    lineNumber: idx + 1,
    diffKind: diffMeta[idx]?.kind ?? 'context',
    tokens: (tokens[idx] ?? []).map((t) => ({
      content: t.content,
      color: t.color,
      fontStyle: t.fontStyle,
    })),
  }));
}

/**
 * Parses a line focus specification like "3-6", "1, 4-7, 10".
 */
export function parseFocusRange(input: string, totalLines: number): Set<number> {
  const result = new Set<number>();
  const parts = input.split(',');

  for (const rawPart of parts) {
    const part = rawPart.trim();
    if (!part) continue;

    if (part.includes('-')) {
      const [startStr, endStr] = part.split('-').map((s) => s.trim());
      const start = Number.parseInt(startStr ?? '', 10);
      const end = Number.parseInt(endStr ?? '', 10);
      if (Number.isNaN(start) || Number.isNaN(end)) continue;
      const lo = Math.max(1, Math.min(start, end));
      const hi = Math.min(totalLines, Math.max(start, end));
      for (let n = lo; n <= hi; n += 1) {
        result.add(n);
      }
    } else {
      const num = Number.parseInt(part, 10);
      if (!Number.isNaN(num) && num >= 1 && num <= totalLines) {
        result.add(num);
      }
    }
  }

  return result;
}

/**
 * Generates an animated sequence of card states for client-side GIF export.
 */
export function buildGifFrames(
  lines: HighlightedLine[],
  mode: CardDisplayMode,
  focusRange: string,
): GifFrameOverride[] {
  const total = Math.max(1, lines.length);

  if (mode === 'focus') {
    // Support multi-step focus via `;` (e.g. "1-2; 4-6; 8-10") or sweep across the focused range
    const stepSpecs = focusRange
      .split(';')
      .map((s) => s.trim())
      .filter(Boolean);

    if (stepSpecs.length > 1) {
      const frames: GifFrameOverride[] = [
        { mode: 'normal', focusedLines: null, holdMultiplier: 3 },
      ];
      for (const spec of stepSpecs) {
        frames.push({
          mode: 'focus',
          focusedLines: parseFocusRange(spec, total),
          holdMultiplier: 4,
        });
      }
      frames.push({ mode: 'normal', focusedLines: null, holdMultiplier: 2 });
      return frames;
    }

    const targetLines = Array.from(parseFocusRange(focusRange, total)).sort((a, b) => a - b);
    if (targetLines.length > 0) {
      const frames: GifFrameOverride[] = [
        { mode: 'normal', focusedLines: null, holdMultiplier: 3 },
      ];
      const built = new Set<number>();
      for (const lineNum of targetLines) {
        built.add(lineNum);
        frames.push({
          mode: 'focus',
          focusedLines: new Set(built),
          holdMultiplier: 1,
        });
      }
      frames.push({
        mode: 'focus',
        focusedLines: new Set(targetLines),
        holdMultiplier: 5,
      });
      return frames;
    }
  }

  if (mode === 'diff') {
    const addedLines = lines.filter((l) => l.diffKind === 'added').map((l) => l.lineNumber);
    const removedLines = lines.filter((l) => l.diffKind === 'removed').map((l) => l.lineNumber);

    if (addedLines.length > 0 || removedLines.length > 0) {
      const frames: GifFrameOverride[] = [];
      // 1. Focus on removed lines first (if any)
      if (removedLines.length > 0) {
        frames.push({
          mode: 'diff',
          focusedLines: new Set(removedLines),
          holdMultiplier: 4,
        });
      }
      // 2. Step through added lines progressively
      if (addedLines.length > 0) {
        const progressive = new Set<number>();
        for (const num of addedLines) {
          progressive.add(num);
          frames.push({
            mode: 'diff',
            focusedLines: new Set(progressive),
            holdMultiplier: 1,
          });
        }
      }
      // 3. Full diff view
      frames.push({
        mode: 'diff',
        focusedLines: null,
        holdMultiplier: 6,
      });
      return frames;
    }
  }

  // Normal mode fallback: progressive line reveal
  const step = Math.max(1, Math.ceil(total / 10));
  const frames: GifFrameOverride[] = [];
  for (let limit = step; limit < total; limit += step) {
    frames.push({
      mode: 'normal',
      focusedLines: null,
      maxVisibleLine: limit,
      holdMultiplier: 1,
    });
  }
  frames.push({
    mode: 'normal',
    focusedLines: null,
    maxVisibleLine: total,
    holdMultiplier: 6,
  });
  return frames;
}
