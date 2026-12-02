export type AspectRatioKey = '16:9' | '4:5' | '9:16';

export type BackgroundPreset = 'matte-dark' | 'pink-glow' | 'dark-grid';

export type SlideLayoutMode = 'text' | 'split' | 'full-image';

export type SplitImagePosition = 'top' | 'bottom' | 'left' | 'right';

export type FullImageFit = 'fit' | 'fill';

export interface SlideConfig {
  layout: SlideLayoutMode;
  splitPosition: SplitImagePosition;
  imageFit: FullImageFit;
  imageId: string | null;
  imageName: string | null;
}

export const DEFAULT_SLIDE_CONFIG: SlideConfig = {
  layout: 'text',
  splitPosition: 'right',
  imageFit: 'fit',
  imageId: null,
  imageName: null,
};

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
  slideConfigs?: Record<number, SlideConfig>;
}

export const DEFAULT_SLIDE_MARKDOWN = `Make *sharp* slides from plain text
Separate slides with --- on its own line.
---
Wrap words in *asterisks* for pink
Any line below the heading becomes a quiet caption.
---
Runs *entirely* in your browser
Auto-saved to localStorage, portable via .uwu.json.
---
Three native formats: *16:9*, *4:5*, *9:16*
Rendered 1:1 at exact pixel dimensions — no blurry scaling.
---
Done editing? Export a *PNG* or *.ZIP*
Use ⌘K anytime to jump between tools or trigger exports.`;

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
  slideConfigs: {},
};
