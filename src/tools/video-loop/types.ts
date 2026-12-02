export type VideoMaxWidth = 480 | 720 | 1080;

export type VideoGifFps = 8 | 12 | 15;

export interface VideoLoopSettings {
  maxWidth: VideoMaxWidth;
  fps: VideoGifFps;
}

export interface LoadedVideo {
  url: string;
  name: string;
  width: number;
  height: number;
  duration: number;
  size: number;
}

export interface EncodedGifResult {
  blob: Blob;
  width: number;
  height: number;
  frameCount: number;
  size: number;
}

export const DEFAULT_VIDEO_LOOP_SETTINGS: VideoLoopSettings = {
  maxWidth: 720,
  fps: 12,
};
