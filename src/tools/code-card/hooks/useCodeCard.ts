import { useCallback, useEffect, useState } from 'react';
import { STORAGE_KEYS, readLocalStorage, writeLocalStorage } from '../../../lib/storage';
import {
  CODE_LANGUAGES,
  type CodeCardSettings,
  type CodeCardState,
  type CodeLanguage,
  DEFAULT_CODE_CARD_SETTINGS,
  DEFAULT_CODE_CARD_STATE,
} from '../types';

const VALID_LANGUAGES = new Set<string>(CODE_LANGUAGES.map((l) => l.id));

function sanitizeCodeCardState(raw: unknown): CodeCardState {
  if (typeof raw !== 'object' || raw === null) {
    return DEFAULT_CODE_CARD_STATE;
  }
  const c = raw as Partial<CodeCardState>;
  const s = c.settings ?? DEFAULT_CODE_CARD_SETTINGS;

  return {
    code: typeof c.code === 'string' ? c.code : DEFAULT_CODE_CARD_STATE.code,
    settings: {
      language: VALID_LANGUAGES.has(String(s.language))
        ? (s.language as CodeLanguage)
        : DEFAULT_CODE_CARD_SETTINGS.language,
      mode:
        s.mode === 'normal' || s.mode === 'diff' || s.mode === 'focus'
          ? s.mode
          : DEFAULT_CODE_CARD_SETTINGS.mode,
      focusRange:
        typeof s.focusRange === 'string' ? s.focusRange : DEFAULT_CODE_CARD_SETTINGS.focusRange,
      filename: typeof s.filename === 'string' ? s.filename : DEFAULT_CODE_CARD_SETTINGS.filename,
      showTrafficLights:
        typeof s.showTrafficLights === 'boolean'
          ? s.showTrafficLights
          : DEFAULT_CODE_CARD_SETTINGS.showTrafficLights,
      showLineNumbers:
        typeof s.showLineNumbers === 'boolean'
          ? s.showLineNumbers
          : DEFAULT_CODE_CARD_SETTINGS.showLineNumbers,
      padding:
        typeof s.padding === 'number' && !Number.isNaN(s.padding)
          ? Math.min(96, Math.max(16, s.padding))
          : DEFAULT_CODE_CARD_SETTINGS.padding,
      background:
        s.background === 'matte-dark' ||
        s.background === 'pink-glow' ||
        s.background === 'pink-violet' ||
        s.background === 'dark-grid'
          ? s.background
          : DEFAULT_CODE_CARD_SETTINGS.background,
      gifFps:
        s.gifFps === 6 || s.gifFps === 8 || s.gifFps === 12
          ? s.gifFps
          : DEFAULT_CODE_CARD_SETTINGS.gifFps,
    },
  };
}

export function useCodeCard() {
  const [state, setState] = useState<CodeCardState>(() =>
    sanitizeCodeCardState(readLocalStorage(STORAGE_KEYS.CODE_CARD_STATE, DEFAULT_CODE_CARD_STATE)),
  );

  useEffect(() => {
    writeLocalStorage(STORAGE_KEYS.CODE_CARD_STATE, state);
  }, [state]);

  const setCode = useCallback((code: string) => {
    setState((prev) => ({ ...prev, code }));
  }, []);

  const updateSettings = useCallback((patch: Partial<CodeCardSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const resetCard = useCallback(() => {
    setState(DEFAULT_CODE_CARD_STATE);
  }, []);

  const replaceState = useCallback((incoming: CodeCardState) => {
    setState(sanitizeCodeCardState(incoming));
  }, []);

  return {
    state,
    setCode,
    updateSettings,
    resetCard,
    replaceState,
  };
}
