import { ClipboardPaste, Eye, ImagePlus, SlidersHorizontal } from 'lucide-react';
import {
  type ChangeEvent,
  type DragEvent,
  type Ref,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { ScreenshotCanvas, getMockupDimensions } from './components/ScreenshotCanvas';
import { ScreenshotControls } from './components/ScreenshotControls';
import type { LoadedScreenshot, ScreenshotSettings } from './types';
import { copyScreenshotPngToClipboard, downloadScreenshotPng } from './utils/exportScreenshot';

export interface ScreenshotStudioHandle {
  copyPng: () => Promise<void>;
  downloadPng: () => Promise<void>;
  clearImage: () => void;
}

interface ScreenshotStudioProps {
  settings: ScreenshotSettings;
  image: LoadedScreenshot | null;
  onUpdateSettings: (patch: Partial<ScreenshotSettings>) => void;
  onLoadImageFile: (file: File) => Promise<LoadedScreenshot>;
  onClearImage: () => void;
  onNotify: (text: string, tone?: 'success' | 'error' | 'info') => void;
  studioRef?: Ref<ScreenshotStudioHandle>;
}

type MobileTab = 'preview' | 'controls';

export function ScreenshotStudio({
  settings,
  image,
  onUpdateSettings,
  onLoadImageFile,
  onClearImage,
  onNotify,
  studioRef,
}: ScreenshotStudioProps) {
  const [mobileTab, setMobileTab] = useState<MobileTab>('preview');
  const [isDragging, setIsDragging] = useState(false);
  const [busyMode, setBusyMode] = useState<'idle' | 'copy' | 'download'>('idle');
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });

  const stageRef = useRef<HTMLDivElement>(null);
  const exportNodeRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    async (file: File) => {
      try {
        const loaded = await onLoadImageFile(file);
        onNotify(`Loaded ${loaded.name} (${loaded.width}×${loaded.height})`, 'success');
      } catch (error) {
        const msg = error instanceof Error ? error.message : 'Failed to load image';
        onNotify(msg, 'error');
      }
    },
    [onLoadImageFile, onNotify],
  );

  // Global Cmd+V / Ctrl+V clipboard paste listener while Screenshot Studio is mounted
  useEffect(() => {
    const handlePaste = (event: ClipboardEvent) => {
      const items = event.clipboardData?.items;
      if (!items) return;

      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            event.preventDefault();
            void handleFile(file);
            return;
          }
        }
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [handleFile]);

  // Auto-fit preview stage ResizeObserver
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      setStageSize({ width: rect.width, height: rect.height });
    };
    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleCopyPng = useCallback(async () => {
    if (!image || busyMode !== 'idle') return;
    const node = exportNodeRef.current;
    if (!node) return;
    setBusyMode('copy');
    try {
      const { width, height } = getMockupDimensions(image, settings);
      await copyScreenshotPngToClipboard(node, width, height);
      onNotify(`Copied ${width}×${height} PNG to clipboard`, 'success');
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to copy PNG';
      onNotify(msg, 'error');
    } finally {
      setBusyMode('idle');
    }
  }, [busyMode, image, onNotify, settings]);

  const handleDownloadPng = useCallback(async () => {
    if (!image || busyMode !== 'idle') return;
    const node = exportNodeRef.current;
    if (!node) return;
    setBusyMode('download');
    try {
      const { width, height } = getMockupDimensions(image, settings);
      await downloadScreenshotPng(node, width, height, image.name);
      onNotify(`Downloaded ${width}×${height} PNG`, 'success');
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to download PNG';
      onNotify(msg, 'error');
    } finally {
      setBusyMode('idle');
    }
  }, [busyMode, image, onNotify, settings]);

  useImperativeHandle(
    studioRef,
    () => ({
      copyPng: handleCopyPng,
      downloadPng: handleDownloadPng,
      clearImage: onClearImage,
    }),
    [handleCopyPng, handleDownloadPng, onClearImage],
  );

  const handleFileInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) {
      void handleFile(file);
    }
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
    setIsDragging(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      void handleFile(file);
    }
  };

  const dims = image ? getMockupDimensions(image, settings) : null;
  const padding = 32;
  const availWidth = Math.max(0, stageSize.width - padding);
  const availHeight = Math.max(0, stageSize.height - padding);
  const scale =
    dims && availWidth > 0 && availHeight > 0
      ? Math.min(availWidth / dims.width, availHeight / dims.height, 1)
      : 1;

  return (
    <div
      className="flex flex-col flex-1 min-h-0 overflow-hidden"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Mobile tab bar */}
      <div className="lg:hidden grid grid-cols-2 border-b border-[#1E2433] bg-[#131720] shrink-0">
        {(
          [
            { id: 'preview', label: 'Preview', icon: Eye },
            { id: 'controls', label: 'Style & Export', icon: SlidersHorizontal },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = mobileTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMobileTab(tab.id)}
              className={[
                'flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium border-b-2 transition-colors cursor-pointer',
                active
                  ? 'border-[#FF2E7E] text-[#F8FAFC] bg-[#0B0E14]/40'
                  : 'border-transparent text-[#94A3B8] hover:text-[#F8FAFC]',
              ].join(' ')}
            >
              <Icon className={['w-3.5 h-3.5', active ? 'text-[#FF2E7E]' : ''].join(' ')} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Split-Pane */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
        {/* Left Controls Panel */}
        <section
          aria-label="Mockup Controls"
          className={[
            'lg:w-[340px] xl:w-[360px] shrink-0 flex-col min-h-0 lg:border-r border-[#1E2433] bg-[#131720]',
            mobileTab === 'preview' ? 'hidden lg:flex' : 'flex flex-1 lg:flex-none',
          ].join(' ')}
        >
          <ScreenshotControls
            settings={settings}
            hasImage={Boolean(image)}
            onUpdateSettings={onUpdateSettings}
            onUploadClick={() => fileInputRef.current?.click()}
            onClearImage={onClearImage}
            onCopyPng={handleCopyPng}
            onDownloadPng={handleDownloadPng}
            busyMode={busyMode}
          />
        </section>

        {/* Right Preview / Dropzone Stage */}
        <section
          aria-label="Mockup Preview"
          className={[
            'flex-1 min-w-0 min-h-0 flex-col bg-[#0B0E14] relative',
            mobileTab === 'preview' ? 'flex' : 'hidden lg:flex',
          ].join(' ')}
        >
          <div
            ref={stageRef}
            className="flex-1 min-h-[260px] flex items-center justify-center overflow-hidden p-4 relative"
          >
            {image && dims ? (
              <div
                className="relative rounded-xl overflow-hidden border border-[#1E2433] shadow-[0_24px_80px_rgba(0,0,0,0.65)] shrink-0"
                style={{
                  width: `${Math.round(dims.width * scale)}px`,
                  height: `${Math.round(dims.height * scale)}px`,
                }}
              >
                {/* Visual preview wrapper scales; never passed to html-to-image */}
                <div
                  style={{
                    width: `${dims.width}px`,
                    height: `${dims.height}px`,
                    transform: `scale(${scale})`,
                    transformOrigin: 'top left',
                    pointerEvents: 'none',
                  }}
                >
                  <ScreenshotCanvas image={image} settings={settings} />
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className={[
                  'w-full max-w-lg rounded-2xl border-2 border-dashed p-8 sm:p-12 text-center transition-colors cursor-pointer flex flex-col items-center gap-4',
                  isDragging
                    ? 'border-[#FF2E7E] bg-[#FF2E7E]/10'
                    : 'border-[#1E2433] bg-[#131720]/70 hover:border-[#FF2E7E]/60 hover:bg-[#131720]',
                ].join(' ')}
              >
                <div className="w-12 h-12 rounded-xl bg-[#FF2E7E]/15 border border-[#FF2E7E]/40 flex items-center justify-center">
                  <ImagePlus className="w-6 h-6 text-[#FF2E7E]" />
                </div>
                <div className="space-y-1.5">
                  <div className="text-sm font-semibold text-[#F8FAFC]">
                    Drop a screenshot here, or click to browse
                  </div>
                  <div className="text-xs text-[#94A3B8]">
                    Supports PNG, JPEG, WebP, and direct clipboard paste
                  </div>
                </div>
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#0B0E14] border border-[#1E2433] font-mono text-[11px] text-[#94A3B8]">
                  <ClipboardPaste className="w-3.5 h-3.5 text-[#FF2E7E]" />
                  <span>Press ⌘V / Ctrl+V anywhere to paste</span>
                </div>
              </button>
            )}

            {/* Drag overlay when an image is already loaded */}
            {isDragging && image ? (
              <div className="absolute inset-3 rounded-xl border-2 border-dashed border-[#FF2E7E] bg-[#0B0E14]/85 backdrop-blur-xs flex flex-col items-center justify-center gap-2 pointer-events-none">
                <ImagePlus className="w-8 h-8 text-[#FF2E7E]" />
                <span className="text-sm font-medium text-[#F8FAFC]">
                  Drop image to replace screenshot
                </span>
              </div>
            ) : null}
          </div>

          {/* Bottom status bar */}
          <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4 py-2 bg-[#131720] border-t border-[#1E2433] font-mono text-[11px] text-[#94A3B8]">
            <span>
              {image ? `Source: ${image.width}×${image.height}` : 'Waiting for image (⌘V / Drop)'}
            </span>
            {dims ? (
              <span>
                Output: {dims.width}×{dims.height} ({Math.round(scale * 100)}% fit)
              </span>
            ) : null}
          </div>
        </section>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileInputChange}
      />

      {/* Dedicated 1:1 native off-screen export stage (NO transform: scale) */}
      {image ? (
        <div
          aria-hidden="true"
          style={{
            position: 'fixed',
            left: '-99999px',
            top: 0,
            pointerEvents: 'none',
            zIndex: -1,
          }}
        >
          <ScreenshotCanvas canvasRef={exportNodeRef} image={image} settings={settings} />
        </div>
      ) : null}
    </div>
  );
}
