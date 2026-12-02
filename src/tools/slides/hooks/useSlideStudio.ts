import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { STORAGE_KEYS, readLocalStorage, writeLocalStorage } from '../../../lib/storage';
import {
  DEFAULT_SLIDE_CONFIG,
  DEFAULT_SLIDE_SETTINGS,
  DEFAULT_SLIDE_STUDIO_STATE,
  type SlideConfig,
  type SlideSettings,
  type SlideStudioState,
} from '../types';
import { parseDeck, removeSlideFromMarkdown, updateSlideInMarkdown } from '../utils/parseDeck';
import {
  clearAllSlideImageBlobs,
  deleteSlideImageBlob,
  getSlideImageBlob,
  putSlideImageBlob,
} from '../utils/slideImageDb';

function sanitizeSlideConfig(raw: unknown): SlideConfig {
  if (typeof raw !== 'object' || raw === null) {
    return DEFAULT_SLIDE_CONFIG;
  }
  const c = raw as Partial<SlideConfig>;
  return {
    layout:
      c.layout === 'text' || c.layout === 'split' || c.layout === 'full-image'
        ? c.layout
        : DEFAULT_SLIDE_CONFIG.layout,
    splitPosition:
      c.splitPosition === 'top' ||
      c.splitPosition === 'bottom' ||
      c.splitPosition === 'left' ||
      c.splitPosition === 'right'
        ? c.splitPosition
        : DEFAULT_SLIDE_CONFIG.splitPosition,
    imageFit:
      c.imageFit === 'fit' || c.imageFit === 'fill' ? c.imageFit : DEFAULT_SLIDE_CONFIG.imageFit,
    imageId: typeof c.imageId === 'string' ? c.imageId : null,
    imageName: typeof c.imageName === 'string' ? c.imageName : null,
  };
}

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

  const slideConfigs: Record<number, SlideConfig> = {};
  if (candidate.slideConfigs && typeof candidate.slideConfigs === 'object') {
    for (const [key, value] of Object.entries(candidate.slideConfigs)) {
      const idx = Number.parseInt(key, 10);
      if (!Number.isNaN(idx) && idx >= 0) {
        slideConfigs[idx] = sanitizeSlideConfig(value);
      }
    }
  }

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
    slideConfigs,
  };
}

export function useSlideStudio() {
  const [state, setState] = useState<SlideStudioState>(() =>
    sanitizeLoadedState(readLocalStorage(STORAGE_KEYS.SLIDES_STATE, DEFAULT_SLIDE_STUDIO_STATE)),
  );
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [imageUrls, setImageUrls] = useState<Record<string, string>>({});

  // Track all created object URLs for clean revocation
  const urlMapRef = useRef<Map<string, string>>(new Map());

  useEffect(() => {
    writeLocalStorage(STORAGE_KEYS.SLIDES_STATE, state);
  }, [state]);

  // Hydrate persisted IndexedDB blobs into object URLs
  useEffect(() => {
    const configs = state.slideConfigs ?? {};
    const neededIds = new Set<string>();
    for (const cfg of Object.values(configs)) {
      if (cfg.imageId) neededIds.add(cfg.imageId);
    }

    let cancelled = false;

    for (const imageId of neededIds) {
      if (urlMapRef.current.has(imageId)) continue;
      void getSlideImageBlob(imageId)
        .then((blob) => {
          if (cancelled || !blob) return;
          if (urlMapRef.current.has(imageId)) return;
          const url = URL.createObjectURL(blob);
          urlMapRef.current.set(imageId, url);
          setImageUrls((prev) => ({ ...prev, [imageId]: url }));
        })
        .catch(() => {
          // Ignore missing IndexedDB entries gracefully
        });
    }

    return () => {
      cancelled = true;
    };
  }, [state.slideConfigs]);

  // Revoke all object URLs on unmount
  useEffect(() => {
    return () => {
      for (const url of urlMapRef.current.values()) {
        URL.revokeObjectURL(url);
      }
      urlMapRef.current.clear();
    };
  }, []);

  const slides = useMemo(() => parseDeck(state.markdown), [state.markdown]);

  // Clamp activeSlideIndex if slides were deleted
  useEffect(() => {
    if (activeSlideIndex >= slides.length) {
      setActiveSlideIndex(Math.max(0, slides.length - 1));
    }
  }, [activeSlideIndex, slides.length]);

  const getSlideConfig = useCallback(
    (index: number): SlideConfig => state.slideConfigs?.[index] ?? DEFAULT_SLIDE_CONFIG,
    [state.slideConfigs],
  );

  const setMarkdown = useCallback((markdown: string) => {
    setState((prev) => ({ ...prev, markdown }));
  }, []);

  const updateSlideText = useCallback((slideIndex: number, headline: string, subtitle: string) => {
    setState((prev) => ({
      ...prev,
      markdown: updateSlideInMarkdown(prev.markdown, slideIndex, headline, subtitle),
    }));
  }, []);

  const addSlide = useCallback(() => {
    let nextIndex = 0;
    setState((prev) => {
      const currentCount = parseDeck(prev.markdown).length;
      nextIndex = currentCount;
      const trimmedEnd = prev.markdown.trimEnd();
      return {
        ...prev,
        markdown: `${trimmedEnd}\n---\nNew *highlighted* slide\nOptional caption below`,
      };
    });
    setActiveSlideIndex(nextIndex);
  }, []);

  const deleteSlide = useCallback((slideIndex: number) => {
    let removedImageId: string | null = null;
    setState((prev) => {
      const currentSlides = parseDeck(prev.markdown);
      if (currentSlides.length <= 1) return prev;

      const nextMarkdown = removeSlideFromMarkdown(prev.markdown, slideIndex);
      const nextConfigs: Record<number, SlideConfig> = {};
      for (const [key, cfg] of Object.entries(prev.slideConfigs ?? {})) {
        const idx = Number.parseInt(key, 10);
        if (idx === slideIndex) {
          removedImageId = cfg.imageId;
        } else if (idx < slideIndex) {
          nextConfigs[idx] = cfg;
        } else {
          nextConfigs[idx - 1] = cfg;
        }
      }

      return {
        ...prev,
        markdown: nextMarkdown,
        slideConfigs: nextConfigs,
      };
    });

    if (removedImageId) {
      const oldUrl = urlMapRef.current.get(removedImageId);
      if (oldUrl) {
        URL.revokeObjectURL(oldUrl);
        urlMapRef.current.delete(removedImageId);
      }
      setImageUrls((prev) => {
        const next = { ...prev };
        delete next[removedImageId as string];
        return next;
      });
      void deleteSlideImageBlob(removedImageId).catch(() => {});
    }

    setActiveSlideIndex((prev) => Math.max(0, Math.min(prev, slideIndex - 1)));
  }, []);

  const updateSettings = useCallback((patch: Partial<SlideSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const updateSlideConfig = useCallback((slideIndex: number, patch: Partial<SlideConfig>) => {
    setState((prev) => {
      const existing = prev.slideConfigs?.[slideIndex] ?? DEFAULT_SLIDE_CONFIG;
      return {
        ...prev,
        slideConfigs: {
          ...prev.slideConfigs,
          [slideIndex]: { ...existing, ...patch },
        },
      };
    });
  }, []);

  const setSlideImage = useCallback(async (slideIndex: number, file: File): Promise<void> => {
    if (!file.type.startsWith('image/')) {
      throw new Error('Please drop or paste an image file');
    }

    const imageId = `slide-img-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    await putSlideImageBlob(imageId, file);

    const objectUrl = URL.createObjectURL(file);
    urlMapRef.current.set(imageId, objectUrl);
    setImageUrls((prev) => ({ ...prev, [imageId]: objectUrl }));

    let previousImageId: string | null = null;
    setState((prev) => {
      const existing = prev.slideConfigs?.[slideIndex] ?? DEFAULT_SLIDE_CONFIG;
      previousImageId = existing.imageId;
      return {
        ...prev,
        slideConfigs: {
          ...prev.slideConfigs,
          [slideIndex]: {
            ...existing,
            layout: existing.layout === 'text' ? 'split' : existing.layout,
            imageId,
            imageName: file.name || 'pasted-image.png',
          },
        },
      };
    });

    if (previousImageId) {
      const oldUrl = urlMapRef.current.get(previousImageId);
      if (oldUrl) {
        URL.revokeObjectURL(oldUrl);
        urlMapRef.current.delete(previousImageId);
      }
      setImageUrls((prev) => {
        const next = { ...prev };
        delete next[previousImageId as string];
        return next;
      });
      void deleteSlideImageBlob(previousImageId).catch(() => {});
    }
  }, []);

  const clearSlideImage = useCallback((slideIndex: number) => {
    let removedId: string | null = null;
    setState((prev) => {
      const existing = prev.slideConfigs?.[slideIndex] ?? DEFAULT_SLIDE_CONFIG;
      removedId = existing.imageId;
      return {
        ...prev,
        slideConfigs: {
          ...prev.slideConfigs,
          [slideIndex]: {
            ...existing,
            imageId: null,
            imageName: null,
          },
        },
      };
    });

    if (removedId) {
      const oldUrl = urlMapRef.current.get(removedId);
      if (oldUrl) {
        URL.revokeObjectURL(oldUrl);
        urlMapRef.current.delete(removedId);
      }
      setImageUrls((prev) => {
        const next = { ...prev };
        delete next[removedId as string];
        return next;
      });
      void deleteSlideImageBlob(removedId).catch(() => {});
    }
  }, []);

  const resetDeck = useCallback(() => {
    for (const url of urlMapRef.current.values()) {
      URL.revokeObjectURL(url);
    }
    urlMapRef.current.clear();
    setImageUrls({});
    void clearAllSlideImageBlobs().catch(() => {});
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
    imageUrls,
    setActiveSlideIndex,
    getSlideConfig,
    setMarkdown,
    updateSlideText,
    addSlide,
    deleteSlide,
    updateSettings,
    updateSlideConfig,
    setSlideImage,
    clearSlideImage,
    resetDeck,
    replaceState,
  };
}
