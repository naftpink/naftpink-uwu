import { useCallback, useEffect, useRef, useState } from 'react';
import { STORAGE_KEYS, readLocalStorage, writeLocalStorage } from '../../../lib/storage';
import {
  DEFAULT_OPTIMIZER_SETTINGS,
  type OptimizedImageItem,
  type OptimizerSettings,
} from '../types';
import { buildOutputFileName, optimizeAndStripExif } from '../utils/optimizeImage';

function sanitizeOptimizerSettings(raw: unknown): OptimizerSettings {
  if (typeof raw !== 'object' || raw === null) {
    return DEFAULT_OPTIMIZER_SETTINGS;
  }
  const c = raw as Partial<OptimizerSettings>;
  const quality =
    typeof c.quality === 'number' && !Number.isNaN(c.quality)
      ? Math.min(100, Math.max(10, Math.round(c.quality)))
      : DEFAULT_OPTIMIZER_SETTINGS.quality;

  return {
    format:
      c.format === 'webp' || c.format === 'png' || c.format === 'jpeg'
        ? c.format
        : DEFAULT_OPTIMIZER_SETTINGS.format,
    quality,
  };
}

export function useImageOptimizer() {
  const [settings, setSettings] = useState<OptimizerSettings>(() =>
    sanitizeOptimizerSettings(
      readLocalStorage(STORAGE_KEYS.OPTIMIZER_SETTINGS, DEFAULT_OPTIMIZER_SETTINGS),
    ),
  );
  const [items, setItems] = useState<OptimizedImageItem[]>([]);

  const itemsRef = useRef<OptimizedImageItem[]>([]);
  const runIdRef = useRef(0);
  const idCounterRef = useRef(0);

  itemsRef.current = items;

  useEffect(() => {
    writeLocalStorage(STORAGE_KEYS.OPTIMIZER_SETTINGS, settings);
  }, [settings]);

  // Revoke all object URLs on unmount
  useEffect(() => {
    return () => {
      for (const item of itemsRef.current) {
        URL.revokeObjectURL(item.previewUrl);
      }
    };
  }, []);

  const processItem = useCallback(
    async (item: OptimizedImageItem, targetSettings: OptimizerSettings, runId: number) => {
      try {
        const result = await optimizeAndStripExif(
          item.file,
          targetSettings.format,
          targetSettings.quality,
        );
        if (runIdRef.current !== runId) return;

        setItems((prev) =>
          prev.map((entry) =>
            entry.id === item.id
              ? {
                  ...entry,
                  width: result.width,
                  height: result.height,
                  outputBlob: result.blob,
                  outputSize: result.blob.size,
                  outputName: buildOutputFileName(entry.originalName, targetSettings.format),
                  status: 'done',
                  error: undefined,
                }
              : entry,
          ),
        );
      } catch (error) {
        if (runIdRef.current !== runId) return;
        const message = error instanceof Error ? error.message : 'Failed to optimize image';
        setItems((prev) =>
          prev.map((entry) =>
            entry.id === item.id
              ? {
                  ...entry,
                  outputBlob: null,
                  outputSize: null,
                  status: 'error',
                  error: message,
                }
              : entry,
          ),
        );
      }
    },
    [],
  );

  // Re-optimize existing batch when format or quality changes (debounced for smooth slider drag)
  useEffect(() => {
    if (itemsRef.current.length === 0) return;

    const timer = window.setTimeout(() => {
      runIdRef.current += 1;
      const runId = runIdRef.current;
      const currentItems = itemsRef.current;

      setItems((prev) =>
        prev.map((entry) => ({
          ...entry,
          status: 'processing',
          outputName: buildOutputFileName(entry.originalName, settings.format),
        })),
      );

      for (const item of currentItems) {
        void processItem(item, settings, runId);
      }
    }, 120);

    return () => window.clearTimeout(timer);
  }, [settings, processItem]);

  const addFiles = useCallback(
    (fileList: FileList | File[]): number => {
      const incoming = Array.from(fileList).filter((file) => file.type.startsWith('image/'));
      if (incoming.length === 0) return 0;

      const currentRunId = runIdRef.current;
      const newItems: OptimizedImageItem[] = incoming.map((file) => {
        idCounterRef.current += 1;
        return {
          id: `opt-${idCounterRef.current}-${Date.now()}`,
          file,
          originalName: file.name || `image-${idCounterRef.current}.png`,
          originalSize: file.size,
          previewUrl: URL.createObjectURL(file),
          width: 0,
          height: 0,
          outputBlob: null,
          outputSize: null,
          outputName: buildOutputFileName(file.name || 'image', settings.format),
          status: 'processing',
        };
      });

      setItems((prev) => [...newItems, ...prev]);

      for (const item of newItems) {
        void processItem(item, settings, currentRunId);
      }

      return newItems.length;
    },
    [processItem, settings],
  );

  const removeItem = useCallback((id: string) => {
    setItems((prev) => {
      const target = prev.find((entry) => entry.id === id);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((entry) => entry.id !== id);
    });
  }, []);

  const clearAll = useCallback(() => {
    runIdRef.current += 1;
    setItems((prev) => {
      for (const entry of prev) {
        URL.revokeObjectURL(entry.previewUrl);
      }
      return [];
    });
  }, []);

  const updateSettings = useCallback((patch: Partial<OptimizerSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const replaceSettings = useCallback((incoming: OptimizerSettings) => {
    setSettings(sanitizeOptimizerSettings(incoming));
  }, []);

  return {
    settings,
    items,
    updateSettings,
    replaceSettings,
    addFiles,
    removeItem,
    clearAll,
  };
}
