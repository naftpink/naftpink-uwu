export type CodeLanguage =
  | 'typescript'
  | 'javascript'
  | 'rust'
  | 'cpp'
  | 'python'
  | 'bash'
  | 'json'
  | 'diff';

export type CardDisplayMode = 'normal' | 'diff' | 'focus';

export type CodeCardBackground = 'matte-dark' | 'pink-glow' | 'pink-violet' | 'dark-grid';

export type GifFps = 6 | 8 | 12;

export interface LanguageOption {
  id: CodeLanguage;
  label: string;
  defaultExt: string;
}

export const CODE_LANGUAGES: readonly LanguageOption[] = [
  { id: 'typescript', label: 'TypeScript', defaultExt: 'ts' },
  { id: 'javascript', label: 'JavaScript', defaultExt: 'js' },
  { id: 'rust', label: 'Rust', defaultExt: 'rs' },
  { id: 'cpp', label: 'C++', defaultExt: 'cpp' },
  { id: 'python', label: 'Python', defaultExt: 'py' },
  { id: 'bash', label: 'Bash', defaultExt: 'sh' },
  { id: 'json', label: 'JSON', defaultExt: 'json' },
  { id: 'diff', label: 'Diff', defaultExt: 'diff' },
] as const;

export interface CodeCardSettings {
  language: CodeLanguage;
  mode: CardDisplayMode;
  focusRange: string;
  filename: string;
  showTrafficLights: boolean;
  showLineNumbers: boolean;
  padding: number;
  background: CodeCardBackground;
  gifFps: GifFps;
}

export interface CodeCardState {
  code: string;
  settings: CodeCardSettings;
}

export type DiffLineKind = 'context' | 'added' | 'removed';

export interface HighlightToken {
  content: string;
  color?: string;
  fontStyle?: number;
}

export interface HighlightedLine {
  lineNumber: number;
  diffKind: DiffLineKind;
  tokens: HighlightToken[];
}

export interface GifFrameOverride {
  mode: CardDisplayMode;
  focusedLines: Set<number> | null;
  visibleDiffKinds?: Set<DiffLineKind>;
  maxVisibleLine?: number;
  holdMultiplier?: number;
}

export const DEFAULT_CODE_SNIPPET = `export async function renderNativeSlide(node: HTMLElement) {
-  const url = await toPng(node, { pixelRatio: 1 });
+  await document.fonts.ready;
+  const blob = await toBlob(node, {
+    pixelRatio: 2,
+    cacheBust: true,
+  });
+  if (!blob) throw new Error('Render failed');
+  return blob;
}`;

export const DEFAULT_CODE_CARD_SETTINGS: CodeCardSettings = {
  language: 'typescript',
  mode: 'diff',
  focusRange: '3-7',
  filename: 'renderSlide.ts',
  showTrafficLights: true,
  showLineNumbers: true,
  padding: 48,
  background: 'pink-glow',
  gifFps: 8,
};

export const DEFAULT_CODE_CARD_STATE: CodeCardState = {
  code: DEFAULT_CODE_SNIPPET,
  settings: DEFAULT_CODE_CARD_SETTINGS,
};
