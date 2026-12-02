import { useCallback, useEffect, useRef, useState } from 'react';
import { STORAGE_KEYS, readLocalStorage, writeLocalStorage } from '../../../lib/storage';
import { DEFAULT_VIDEO_LOOP_SETTINGS, type LoadedVideo, type VideoLoopSettings } from '../types';

function sanitizeVideoLoopSettings(raw: unknown): VideoLoopSettings {
  if (typeof raw !== 'object' || raw === null) {
    return DEFAULT_VIDEO_LOOP_SETTINGS;
  }
  const c = raw as Partial<VideoLoopSettings>;
  return {
    maxWidth:
      c.maxWidth === 480 || c.maxWidth === 720 || c.maxWidth === 1080
        ? c.maxWidth
        : DEFAULT_VIDEO_LOOP_SETTINGS.maxWidth,
    fps: c.fps === 8 || c.fps === 12 || c.fps === 15 ? c.fps : DEFAULT_VIDEO_LOOP_SETTINGS.fps,
  };
}

function probeVideoMetadata(
  url: string,
): Promise<{ width: number; height: number; duration: number }> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.muted = true;
    video.onloadedmetadata = () => {
      const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 0;
      const width = video.videoWidth;
      const height = video.videoHeight;
      video.removeAttribute('src');
      video.load();
      if (!width || !height || !duration) {
        reject(new Error('Could not read video dimensions or duration'));
        return;
      }
      resolve({ width, height, duration });
    };
    video.onerror = () => {
      video.removeAttribute('src');
      video.load();
      reject(new Error('Unsupported video format in this browser'));
    };
    video.src = url;
  });
}

export function useVideoLoop() {
  const [settings, setSettings] = useState<VideoLoopSettings>(() =>
    sanitizeVideoLoopSettings(
      readLocalStorage(STORAGE_KEYS.VIDEO_LOOP_SETTINGS, DEFAULT_VIDEO_LOOP_SETTINGS),
    ),
  );
  const [video, setVideo] = useState<LoadedVideo | null>(null);
  const urlRef = useRef<string | null>(null);

  useEffect(() => {
    writeLocalStorage(STORAGE_KEYS.VIDEO_LOOP_SETTINGS, settings);
  }, [settings]);

  useEffect(() => {
    return () => {
      if (urlRef.current) {
        URL.revokeObjectURL(urlRef.current);
        urlRef.current = null;
      }
    };
  }, []);

  const updateSettings = useCallback((patch: Partial<VideoLoopSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const replaceSettings = useCallback((incoming: VideoLoopSettings) => {
    setSettings(sanitizeVideoLoopSettings(incoming));
  }, []);

  const loadVideoFile = useCallback(async (file: File): Promise<LoadedVideo> => {
    const isVideo = file.type.startsWith('video/') || /\.(mp4|webm|mov|m4v)$/i.test(file.name);
    if (!isVideo) {
      throw new Error('Please drop an .mp4, .webm, or .mov video file');
    }

    const objectUrl = URL.createObjectURL(file);
    try {
      const meta = await probeVideoMetadata(objectUrl);
      if (urlRef.current) {
        URL.revokeObjectURL(urlRef.current);
      }
      urlRef.current = objectUrl;
      const loaded: LoadedVideo = {
        url: objectUrl,
        name: file.name,
        width: meta.width,
        height: meta.height,
        duration: meta.duration,
        size: file.size,
      };
      setVideo(loaded);
      return loaded;
    } catch (error) {
      URL.revokeObjectURL(objectUrl);
      throw error;
    }
  }, []);

  const clearVideo = useCallback(() => {
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }
    setVideo(null);
  }, []);

  return {
    settings,
    video,
    updateSettings,
    replaceSettings,
    loadVideoFile,
    clearVideo,
  };
}
