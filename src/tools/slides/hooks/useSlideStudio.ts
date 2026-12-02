import { useCallback, useEffect, useMemo, useState } from 'react';
import { STORAGE_KEYS, readLocalStorage, writeLocalStorage } from '../../../lib/storage';
import {
  DEFAULT_SLIDE_SETTINGS,
  DEFAULT_SLIDE_STUDIO_STATE,
  type SlideSettings,
  type SlideStudioState,
} from '../types';
import { parseDeck } from '../utils/parseDeck';

function sanitizeLoadedState(raw: unknown): SlideStudioState {
  if (typeof raw !== 'object' || raw === null) {
    return DEFAULT_SLIDE_STUDIO_STATE;
  }
  const candidate = raw as Partial<SlideStudioState>;
  const markdown =
    typeof candidate.markdown === 'string'
      ? candidate.markdown
      : DEFAULT_SLIDE_STUDIO_STATE.markdown;
  const rawSettings = candidate.settings ?? DEFAULT_SLIDE_SETTINGS;

  return {
    markdown,
    settings: {
      aspectRatio:
        rawSettings.aspectRatio === '16:9' ||
        rawSettings.aspectRatio === '4:5' ||
        rawSettings.aspectRatio === '9:16'
          ? rawSettings.aspectRatio
          : DEFAULT_SLIDE_SETTINGS.aspectRatio,
      background:
        rawSettings.background === 'matte-dark' ||
        rawSettings.background === 'pink-glow' ||
        rawSettings.background === 'dark-grid'
          ? rawSettings.background
          : DEFAULT_SLIDE_SETTINGS.background,
      showTrafficLights:
        typeof rawSettings.showTrafficLights === 'boolean'
          ? rawSettings.showTrafficLights
          : DEFAULT_SLIDE_SETTINGS.showTrafficLights,
      showSlideCounter:
        typeof rawSettings.showSlideCounter === 'boolean'
          ? rawSettings.showSlideCounter
          : DEFAULT_SLIDE_SETTINGS.showSlideCounter,
      showWatermark:
        typeof rawSettings.showWatermark === 'boolean'
          ? rawSettings.showWatermark
          : DEFAULT_SLIDE_SETTINGS.showWatermark,
      watermarkText:
        typeof rawSettings.watermarkText === 'string'
          ? rawSettings.watermarkText
          : DEFAULT_SLIDE_SETTINGS.watermarkText,
    },
  };
}

export function useSlideStudio() {
  const [state, setState] = useState<SlideStudioState>(() =>
    sanitizeLoadedState(readLocalStorage(STORAGE_KEYS.SLIDES_STATE, DEFAULT_SLIDE_STUDIO_STATE)),
  );
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);

  useEffect(() => {
    writeLocalStorage(STORAGE_KEYS.SLIDES_STATE, state);
  }, [state]);

  const slides = useMemo(() => parseDeck(state.markdown), [state.markdown]);

  // Clamp activeSlideIndex if slides were deleted
  useEffect(() => {
    if (activeSlideIndex >= slides.length) {
      setActiveSlideIndex(Math.max(0, slides.length - 1));
    }
  }, [activeSlideIndex, slides.length]);

  const setMarkdown = useCallback((markdown: string) => {
    setState((prev) => ({ ...prev, markdown }));
  }, []);

  const updateSettings = useCallback((patch: Partial<SlideSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const resetDeck = useCallback(() => {
    setState(DEFAULT_SLIDE_STUDIO_STATE);
    setActiveSlideIndex(0);
  }, []);

  const replaceState = useCallback((incoming: SlideStudioState) => {
    setState(sanitizeLoadedState(incoming));
    setActiveSlideIndex(0);
  }, []);

  return {
    state,
    slides,
    activeSlideIndex,
    setActiveSlideIndex,
    setMarkdown,
    updateSettings,
    resetDeck,
    replaceState,
  };
}
