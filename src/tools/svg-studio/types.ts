export type SvgColorMode = 'original' | 'currentColor' | 'pink' | 'white';

export type SvgPngSize = 256 | 512 | 1024;

export interface SvgStudioSettings {
  colorMode: SvgColorMode;
  minify: boolean;
  componentName: string;
  pngSize: SvgPngSize;
}

export interface SvgStudioState {
  rawSvg: string;
  settings: SvgStudioSettings;
}

export const DEFAULT_SVG_MARKUP = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#FF2E7E" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
  <rect x="3" y="3" width="18" height="18" rx="4" />
  <path d="M8 9.5v3a2 2 0 0 0 4 0v-3" />
  <path d="M12 9.5v3a2 2 0 0 0 4 0v-3" />
  <circle cx="17.5" cy="17.5" r="1" fill="#FF2E7E" stroke="none" />
</svg>`;

export const DEFAULT_SVG_STUDIO_SETTINGS: SvgStudioSettings = {
  colorMode: 'original',
  minify: true,
  componentName: 'UwuIcon',
  pngSize: 512,
};

export const DEFAULT_SVG_STUDIO_STATE: SvgStudioState = {
  rawSvg: DEFAULT_SVG_MARKUP,
  settings: DEFAULT_SVG_STUDIO_SETTINGS,
};
