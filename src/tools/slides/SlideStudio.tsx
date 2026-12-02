import { Eye, FileText, SlidersHorizontal } from 'lucide-react';
import {
  type ChangeEvent,
  type Ref,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { flushSync } from 'react-dom';
import { MarkdownDeckEditor } from './components/MarkdownDeckEditor';
import { SlideCanvas } from './components/SlideCanvas';
import { SlideControls } from './components/SlideControls';
import { SlidePreviewStage } from './components/SlidePreviewStage';
import type { SlideConfig, SlideData, SlideSettings, SlideStudioState } from './types';
import { exportAllSlidesZip, exportSingleSlidePng } from './utils/exportSlides';

export interface SlideStudioHandle {
  exportCurrentPng: () => Promise<void>;
  exportAllZip: () => Promise<void>;
}

interface SlideStudioProps {
  state: SlideStudioState;
  slides: SlideData[];
  activeSlideIndex: number;
  imageUrls: Record<string, string>;
  getSlideConfig: (index: number) => SlideConfig;
  onSelectSlide: (index: number) => void;
  onChangeMarkdown: (markdown: string) => void;
  onUpdateSettings: (patch: Partial<SlideSettings>) => void;
  onUpdateSlideConfig: (slideIndex: number, patch: Partial<SlideConfig>) => void;
  onSetSlideImage: (slideIndex: number, file: File) => Promise<void>;
  onClearSlideImage: (slideIndex: number) => void;
  onResetDeck: () => void;
  onNotify: (text: string, tone?: 'success' | 'error' | 'info') => void;
  studioRef?: Ref<SlideStudioHandle>;
}

type MobileTab = 'preview' | 'editor' | 'controls';

export function SlideStudio({
  state,
  slides,
  activeSlideIndex,
  imageUrls,
  getSlideConfig,
  onSelectSlide,
  onChangeMarkdown,
  onUpdateSettings,
  onUpdateSlideConfig,
  onSetSlideImage,
  onClearSlideImage,
  onResetDeck,
  onNotify,
  studioRef,
}: SlideStudioProps) {
  const [mobileTab, setMobileTab] = useState<MobileTab>('preview');
  const [exportingMode, setExportingMode] = useState<'idle' | 'png' | 'zip'>('idle');
  const [zipProgress, setZipProgress] = useState<string | null>(null);
  const [exportSlideIndex, setExportSlideIndex] = useState<number>(activeSlideIndex);

  const exportNodeRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAttachImage = useCallback(
    async (file: File) => {
      try {
        await onSetSlideImage(activeSlideIndex, file);
        onNotify(`Attached image to slide ${activeSlideIndex + 1}`, 'success');
      } catch (error) {
        const msg = error instanceof Error ? error.message : 'Failed to attach image';
        onNotify(msg, 'error');
      }
    },
    [activeSlideIndex, onNotify, onSetSlideImage],
  );

  // Global Cmd+V / Ctrl+V image paste into the active slide (text paste continues normally)
  useEffect(() => {
    const handlePaste = (event: ClipboardEvent) => {
      const items = event.clipboardData?.items;
      if (!items) return;

      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            event.preventDefault();
            void handleAttachImage(file);
            return;
          }
        }
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [handleAttachImage]);

  const handleExportPng = useCallback(async () => {
    if (exportingMode !== 'idle') return;
    setExportingMode('png');
    try {
      flushSync(() => {
        setExportSlideIndex(activeSlideIndex);
      });
      const node = exportNodeRef.current;
      if (!node) {
        throw new Error('Export stage is not ready');
      }
      await exportSingleSlidePng(node, activeSlideIndex + 1, state.settings.aspectRatio);
      onNotify(`Exported slide ${activeSlideIndex + 1} as PNG`, 'success');
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to export PNG';
      onNotify(msg, 'error');
    } finally {
      setExportingMode('idle');
    }
  }, [activeSlideIndex, exportingMode, onNotify, state.settings.aspectRatio]);

  const handleExportZip = useCallback(async () => {
    if (exportingMode !== 'idle') return;
    setExportingMode('zip');
    setZipProgress(`0/${slides.length}`);
    try {
      await exportAllSlidesZip({
        slideCount: slides.length,
        aspectRatio: state.settings.aspectRatio,
        renderSlideIndex: (index) => {
          flushSync(() => {
            setExportSlideIndex(index);
          });
        },
        getExportNode: () => exportNodeRef.current,
        onProgress: (current, total) => {
          setZipProgress(`${current}/${total}`);
        },
      });
      onNotify(`Exported ${slides.length} slides to ZIP`, 'success');
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to export ZIP';
      onNotify(msg, 'error');
    } finally {
      setExportingMode('idle');
      setZipProgress(null);
    }
  }, [exportingMode, onNotify, slides.length, state.settings.aspectRatio]);

  useImperativeHandle(
    studioRef,
    () => ({
      exportCurrentPng: handleExportPng,
      exportAllZip: handleExportZip,
    }),
    [handleExportPng, handleExportZip],
  );

  const handleFileInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) {
      void handleAttachImage(file);
    }
  };

  const activeConfig = getSlideConfig(activeSlideIndex);
  const activeImageUrl = activeConfig.imageId ? (imageUrls[activeConfig.imageId] ?? null) : null;

  const exportSlide = slides[exportSlideIndex] ?? slides[activeSlideIndex] ?? slides[0];
  const exportConfig = getSlideConfig(exportSlide?.index ?? activeSlideIndex);
  const exportImageUrl = exportConfig.imageId ? (imageUrls[exportConfig.imageId] ?? null) : null;

  return (
    <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
      {/* Mobile-only pane switcher */}
      <div className="lg:hidden grid grid-cols-3 border-b border-[#1E2433] bg-[#131720] shrink-0">
        {(
          [
            { id: 'preview', label: 'Preview', icon: Eye },
            { id: 'editor', label: 'Markdown', icon: FileText },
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
                  ? 'border-[#FF2E7E] text-[#F8FAFC]'
                  : 'border-transparent text-[#94A3B8] hover:text-[#F8FAFC]',
              ].join(' ')}
            >
              <Icon className={['w-3.5 h-3.5', active ? 'text-[#FF2E7E]' : ''].join(' ')} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Split-Pane Workspace */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
        {/* Left Pane: Markdown Editor + Visual Controls */}
        <section
          aria-label="Deck Editor and Controls"
          className={[
            'lg:w-[400px] xl:w-[440px] shrink-0 flex-col min-h-0 lg:border-r border-[#1E2433] bg-[#131720]',
            mobileTab === 'preview' ? 'hidden lg:flex' : 'flex flex-1 lg:flex-none',
          ].join(' ')}
        >
          {/* Markdown Editor */}
          <div
            className={[
              'min-h-0 flex-col',
              mobileTab === 'controls' ? 'hidden lg:flex lg:flex-1' : 'flex flex-1',
            ].join(' ')}
          >
            <MarkdownDeckEditor
              markdown={state.markdown}
              slideCount={slides.length}
              onChange={onChangeMarkdown}
              onCursorSlideChange={onSelectSlide}
              onReset={onResetDeck}
            />
          </div>

          {/* Visual & Export Controls */}
          <div
            className={[
              'lg:border-t border-[#1E2433] lg:max-h-[54%] overflow-y-auto',
              mobileTab === 'editor' ? 'hidden lg:block' : 'block flex-1 lg:flex-none',
            ].join(' ')}
          >
            <SlideControls
              activeSlideNumber={activeSlideIndex + 1}
              slideConfig={activeConfig}
              onUpdateSlideConfig={(patch) => onUpdateSlideConfig(activeSlideIndex, patch)}
              onUploadSlideImageClick={() => fileInputRef.current?.click()}
              onClearSlideImage={() => {
                onClearSlideImage(activeSlideIndex);
                onNotify(`Removed image from slide ${activeSlideIndex + 1}`, 'info');
              }}
              settings={state.settings}
              onUpdateSettings={onUpdateSettings}
              onExportPng={handleExportPng}
              onExportZip={handleExportZip}
              exportingMode={exportingMode}
              zipProgress={zipProgress}
            />
          </div>
        </section>

        {/* Right Pane: Auto-Fit Slide Preview Stage */}
        <section
          aria-label="Slide Preview"
          className={[
            'flex-1 min-w-0 min-h-0 flex-col',
            mobileTab === 'preview' ? 'flex' : 'hidden lg:flex',
          ].join(' ')}
        >
          <SlidePreviewStage
            slides={slides}
            activeSlideIndex={activeSlideIndex}
            activeSlideConfig={activeConfig}
            activeImageUrl={activeImageUrl}
            onSelectSlide={onSelectSlide}
            onDropImage={(file) => {
              void handleAttachImage(file);
            }}
            settings={state.settings}
          />
        </section>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileInputChange}
      />

      {/*
        Dedicated 1:1 native export stage (NO CSS transform: scale).
        Positioned off-screen so html-to-image captures exact native pixels (1920x1080, 1080x1350, 1080x1920).
      */}
      {exportSlide ? (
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
          <SlideCanvas
            canvasRef={exportNodeRef}
            slide={exportSlide}
            totalSlides={slides.length}
            settings={state.settings}
            slideConfig={exportConfig}
            imageUrl={exportImageUrl}
          />
        </div>
      ) : null}
    </div>
  );
}
