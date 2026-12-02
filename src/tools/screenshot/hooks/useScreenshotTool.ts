import { useCallback, useEffect, useRef, useState } from 'react';
import { STORAGE_KEYS, readLocalStorage, writeLocalStorage } from '../../../lib/storage';
import {
  DEFAULT_SCREENSHOT_SETTINGS,
  type LoadedScreenshot,
  type ScreenshotSettings,
} from '../types';

function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || Number.isNaN(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

function sanitizeScreenshotSettings(raw: unknown): ScreenshotSettings {
  if (typeof raw !== 'object' || raw === null) {
    return DEFAULT_SCREENSHOT_SETTINGS;
  }
  const c = raw as Partial<ScreenshotSettings>;
  return {
    frameStyle:
      c.frameStyle === 'macos' || c.frameStyle === 'rounded' || c.frameStyle === 'frameless'
        ? c.frameStyle
        : DEFAULT_SCREENSHOT_SETTINGS.frameStyle,
    windowTitle:
      typeof c.windowTitle === 'string' ? c.windowTitle : DEFAULT_SCREENSHOT_SETTINGS.windowTitle,
    padding: clampNumber(c.padding, 0, 160, DEFAULT_SCREENSHOT_SETTINGS.padding),
    borderRadius: clampNumber(c.borderRadius, 0, 40, DEFAULT_SCREENSHOT_SETTINGS.borderRadius),
    shadowIntensity: clampNumber(
      c.shadowIntensity,
      0,
      100,
      DEFAULT_SCREENSHOT_SETTINGS.shadowIntensity,
    ),
    background:
      c.background === 'dark-mesh' ||
      c.background === 'pink-violet' ||
      c.background === 'solid-dark'
        ? c.background
        : DEFAULT_SCREENSHOT_SETTINGS.background,
  };
}

function readImageDimensions(url: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
    };
    img.onerror = () => {
      reject(new Error('Could not decode image file'));
    };
    img.src = url;
  });
}

export function useScreenshotTool() {
  const [settings, setSettings] = useState<ScreenshotSettings>(() =>
    sanitizeScreenshotSettings(
      readLocalStorage(STORAGE_KEYS.SCREENSHOT_SETTINGS, DEFAULT_SCREENSHOT_SETTINGS),
    ),
  );
  const [image, setImage] = useState<LoadedScreenshot | null>(null);
  const currentUrlRef = useRef<string | null>(null);

  useEffect(() => {
    writeLocalStorage(STORAGE_KEYS.SCREENSHOT_SETTINGS, settings);
  }, [settings]);

  // Revoke any active object URL on unmount
  useEffect(() => {
    return () => {
      if (currentUrlRef.current) {
        URL.revokeObjectURL(currentUrlRef.current);
        currentUrlRef.current = null;
      }
    };
  }, []);

  const updateSettings = useCallback((patch: Partial<ScreenshotSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const replaceSettings = useCallback((incoming: ScreenshotSettings) => {
    setSettings(sanitizeScreenshotSettings(incoming));
  }, []);

  const loadImageFile = useCallback(async (file: File): Promise<LoadedScreenshot> => {
    if (!file.type.startsWith('image/')) {
      throw new Error('Please drop or paste an image file');
    }
    const objectUrl = URL.createObjectURL(file);
    try {
      const { width, height } = await readImageDimensions(objectUrl);
      if (currentUrlRef.current) {
        URL.revokeObjectURL(currentUrlRef.current);
      }
      currentUrlRef.current = objectUrl;
      const loaded: LoadedScreenshot = {
        url: objectUrl,
        name: file.name || 'clipboard-screenshot.png',
        width,
        height,
      };
      setImage(loaded);
      return loaded;
    } catch (error) {
      URL.revokeObjectURL(objectUrl);
      throw error;
    }
  }, []);

  const clearImage = useCallback(() => {
    if (currentUrlRef.current) {
      URL.revokeObjectURL(currentUrlRef.current);
      currentUrlRef.current = null;
    }
    setImage(null);
  }, []);

  return {
    settings,
    image,
    updateSettings,
    replaceSettings,
    loadImageFile,
    clearImage,
  };
}
