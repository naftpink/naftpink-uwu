import { useCallback, useEffect, useState } from 'react';
import { STORAGE_KEYS, readLocalStorage, writeLocalStorage } from '../../../lib/storage';
import {
  DEFAULT_SVG_STUDIO_SETTINGS,
  DEFAULT_SVG_STUDIO_STATE,
  type SvgStudioSettings,
  type SvgStudioState,
} from '../types';

function sanitizeSvgStudioState(raw: unknown): SvgStudioState {
  if (typeof raw !== 'object' || raw === null) {
    return DEFAULT_SVG_STUDIO_STATE;
  }
  const c = raw as Partial<SvgStudioState>;
  const s = c.settings ?? DEFAULT_SVG_STUDIO_SETTINGS;

  return {
    rawSvg: typeof c.rawSvg === 'string' ? c.rawSvg : DEFAULT_SVG_STUDIO_STATE.rawSvg,
    settings: {
      colorMode:
        s.colorMode === 'original' ||
        s.colorMode === 'currentColor' ||
        s.colorMode === 'pink' ||
        s.colorMode === 'white'
          ? s.colorMode
          : DEFAULT_SVG_STUDIO_SETTINGS.colorMode,
      minify: typeof s.minify === 'boolean' ? s.minify : DEFAULT_SVG_STUDIO_SETTINGS.minify,
      componentName:
        typeof s.componentName === 'string'
          ? s.componentName
          : DEFAULT_SVG_STUDIO_SETTINGS.componentName,
      pngSize:
        s.pngSize === 256 || s.pngSize === 512 || s.pngSize === 1024
          ? s.pngSize
          : DEFAULT_SVG_STUDIO_SETTINGS.pngSize,
    },
  };
}

export function useSvgStudio() {
  const [state, setState] = useState<SvgStudioState>(() =>
    sanitizeSvgStudioState(
      readLocalStorage(STORAGE_KEYS.SVG_STUDIO_STATE, DEFAULT_SVG_STUDIO_STATE),
    ),
  );

  useEffect(() => {
    writeLocalStorage(STORAGE_KEYS.SVG_STUDIO_STATE, state);
  }, [state]);

  const setRawSvg = useCallback((rawSvg: string) => {
    setState((prev) => ({ ...prev, rawSvg }));
  }, []);

  const updateSettings = useCallback((patch: Partial<SvgStudioSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const resetSvg = useCallback(() => {
    setState(DEFAULT_SVG_STUDIO_STATE);
  }, []);

  const replaceState = useCallback((incoming: SvgStudioState) => {
    setState(sanitizeSvgStudioState(incoming));
  }, []);

  return {
    state,
    setRawSvg,
    updateSettings,
    resetSvg,
    replaceState,
  };
}
