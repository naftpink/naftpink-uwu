export type FrameStyle = 'macos' | 'rounded' | 'frameless';

export type ScreenshotBackground = 'dark-mesh' | 'pink-violet' | 'solid-dark';

export interface ScreenshotSettings {
  frameStyle: FrameStyle;
  windowTitle: string;
  padding: number;
  borderRadius: number;
  shadowIntensity: number;
  background: ScreenshotBackground;
}

export interface LoadedScreenshot {
  url: string;
  name: string;
  width: number;
  height: number;
}

export const MACOS_HEADER_HEIGHT = 40;

export const DEFAULT_SCREENSHOT_SETTINGS: ScreenshotSettings = {
  frameStyle: 'macos',
  windowTitle: 'uwu.app — preview',
  padding: 64,
  borderRadius: 16,
  shadowIntensity: 65,
  background: 'dark-mesh',
};
