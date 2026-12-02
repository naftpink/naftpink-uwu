import type { CodeCardState } from '../tools/code-card/types';
import type { OptimizerSettings } from '../tools/optimizer/types';
import type { ScreenshotSettings } from '../tools/screenshot/types';
import type { SlideStudioState } from '../tools/slides/types';

export type ToolId = 'slides' | 'screenshot' | 'optimizer' | 'code-card';

export type ToolPath = '/slides' | '/screenshot' | '/optimizer' | '/code-card';

export interface ToolMeta {
  id: ToolId;
  path: ToolPath;
  name: string;
  shortName: string;
  description: string;
}

export const TOOL_REGISTRY: readonly ToolMeta[] = [
  {
    id: 'slides',
    path: '/slides',
    name: 'Slide & Carousel Studio',
    shortName: 'Slides',
    description: 'Markdown to native 1:1 PNG & ZIP decks',
  },
  {
    id: 'screenshot',
    path: '/screenshot',
    name: 'Screenshot Mockup Wrapper',
    shortName: 'Mockup',
    description: 'Paste or drop screenshots into framed mockups',
  },
  {
    id: 'optimizer',
    path: '/optimizer',
    name: 'Image Optimizer & EXIF Stripper',
    shortName: 'Optimizer',
    description: 'Batch Canvas compression & EXIF removal',
  },
  {
    id: 'code-card',
    path: '/code-card',
    name: 'Code & Diff Card Studio',
    shortName: 'Code Card',
    description: 'Syntax-highlighted code, diffs, 2x PNG & GIF',
  },
] as const;

export function isValidToolId(value: unknown): value is ToolId {
  return (
    value === 'slides' || value === 'screenshot' || value === 'optimizer' || value === 'code-card'
  );
}

export function getToolPathById(id: ToolId): ToolPath {
  switch (id) {
    case 'slides':
      return '/slides';
    case 'screenshot':
      return '/screenshot';
    case 'optimizer':
      return '/optimizer';
    case 'code-card':
      return '/code-card';
  }
}

export function getToolIdFromPathname(pathname: string): ToolId {
  if (pathname.startsWith('/screenshot')) return 'screenshot';
  if (pathname.startsWith('/optimizer')) return 'optimizer';
  if (pathname.startsWith('/code-card')) return 'code-card';
  return 'slides';
}

export interface UwuBackupPayload {
  app: 'uwu';
  version: 1;
  exportedAt: string;
  activeToolId: ToolId;
  tools: {
    slides?: SlideStudioState;
    screenshot?: ScreenshotSettings;
    optimizer?: OptimizerSettings;
    codeCard?: CodeCardState;
  };
}
