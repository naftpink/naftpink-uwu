export type AspectRatioKey = '16:9' | '4:5' | '9:16';

export type BackgroundPreset = 'matte-dark' | 'pink-glow' | 'dark-grid';

export interface AspectRatioSpec {
  key: AspectRatioKey;
  label: string;
  width: number;
  height: number;
  dimensionsLabel: string;
}

export const ASPECT_RATIOS: Record<AspectRatioKey, AspectRatioSpec> = {
  '16:9': {
    key: '16:9',
    label: '16:9',
    width: 1920,
    height: 1080,
    dimensionsLabel: '1920×1080',
  },
  '4:5': {
    key: '4:5',
    label: '4:5',
    width: 1080,
    height: 1350,
    dimensionsLabel: '1080×1350',
  },
  '9:16': {
    key: '9:16',
    label: '9:16',
    width: 1080,
    height: 1920,
    dimensionsLabel: '1080×1920',
  },
};

export interface TextSegment {
  text: string;
  accent: boolean;
}

export interface SlideData {
  index: number;
  raw: string;
  headline: string;
  headlineSegments: TextSegment[];
  subtitle: string;
}

export interface SlideSettings {
  aspectRatio: AspectRatioKey;
  background: BackgroundPreset;
  showTrafficLights: boolean;
  showSlideCounter: boolean;
  showWatermark: boolean;
  watermarkText: string;
}

export interface SlideStudioState {
  markdown: string;
  settings: SlideSettings;
}

export const DEFAULT_SLIDE_MARKDOWN = `Ship *crisp* developer slides in seconds
Write plain markdown on the left. Export native 1:1 PNGs on the right.
---
Wrap any word in *asterisks* for neon pink
Optional subtitle lines sit cleanly below your main headline.
---
Zero backend. *100% unmanaged* local studio.
Your decks auto-save to localStorage and export cleanly to .uwu.json.
---
Three native presets: *16:9*, *4:5*, and *9:16*
Built for YouTube thumbnails, LinkedIn carousels, and vertical reels.
---
Ready to publish? Hit *Export All (.ZIP)*
Every slide renders at exact native pixel resolution with zero blur.`;

export const DEFAULT_SLIDE_SETTINGS: SlideSettings = {
  aspectRatio: '16:9',
  background: 'pink-glow',
  showTrafficLights: true,
  showSlideCounter: true,
  showWatermark: true,
  watermarkText: '@uwu.studio',
};

export const DEFAULT_SLIDE_STUDIO_STATE: SlideStudioState = {
  markdown: DEFAULT_SLIDE_MARKDOWN,
  settings: DEFAULT_SLIDE_SETTINGS,
};
