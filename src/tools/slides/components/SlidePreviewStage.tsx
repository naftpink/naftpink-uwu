import { ChevronLeft, ChevronRight, ImagePlus } from 'lucide-react';
import { type DragEvent, useEffect, useRef, useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { ASPECT_RATIOS, type SlideConfig, type SlideData, type SlideSettings } from '../types';
import { SlideCanvas } from './SlideCanvas';

interface SlidePreviewStageProps {
  slides: SlideData[];
  activeSlideIndex: number;
  activeSlideConfig: SlideConfig;
  activeImageUrl: string | null;
  onSelectSlide: (index: number) => void;
  onDropImage: (file: File) => void;
  settings: SlideSettings;
}

export function SlidePreviewStage({
  slides,
  activeSlideIndex,
  activeSlideConfig,
  activeImageUrl,
  onSelectSlide,
  onDropImage,
  settings,
}: SlidePreviewStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const spec = ASPECT_RATIOS[settings.aspectRatio];
  const activeSlide = slides[activeSlideIndex] ?? slides[0];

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

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT' || target.isContentEditable)
      ) {
        return;
      }
      if (event.key === 'ArrowLeft' && activeSlideIndex > 0) {
        event.preventDefault();
        onSelectSlide(activeSlideIndex - 1);
      } else if (event.key === 'ArrowRight' && activeSlideIndex < slides.length - 1) {
        event.preventDefault();
        onSelectSlide(activeSlideIndex + 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeSlideIndex, slides.length, onSelectSlide]);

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
      onDropImage(file);
    }
  };

  const padding = 40;
  const availWidth = Math.max(0, stageSize.width - padding);
  const availHeight = Math.max(0, stageSize.height - padding);
  const scale =
    availWidth > 0 && availHeight > 0
      ? Math.min(availWidth / spec.width, availHeight / spec.height, 1)
      : 0.2;

  const scaledWidth = Math.round(spec.width * scale);
  const scaledHeight = Math.round(spec.height * scale);

  return (
    <div
      className="flex flex-col flex-1 min-h-0 uwu-stage-dots relative"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Auto-fit scaled preview viewport */}
      <div
        ref={stageRef}
        className="flex-1 min-h-[260px] flex items-center justify-center overflow-hidden p-5 relative"
      >
        {activeSlide ? (
          <div
            className="relative rounded-lg overflow-hidden ring-1 ring-white/10 shadow-[0_24px_64px_rgba(0,0,0,0.65)] shrink-0"
            style={{
              width: `${scaledWidth}px`,
              height: `${scaledHeight}px`,
            }}
          >
            {/* Visual preview wrapper applies transform: scale; never passed to html-to-image */}
            <div
              style={{
                width: `${spec.width}px`,
                height: `${spec.height}px`,
                transform: `scale(${scale})`,
                transformOrigin: 'top left',
                pointerEvents: 'none',
              }}
            >
              <SlideCanvas
                slide={activeSlide}
                totalSlides={slides.length}
                settings={settings}
                slideConfig={activeSlideConfig}
                imageUrl={activeImageUrl}
              />
            </div>
          </div>
        ) : null}

        {isDragging ? (
          <div className="absolute inset-4 rounded-lg border border-[#FF2E7E] bg-[#0B0E14]/85 backdrop-blur-[2px] flex items-center justify-center gap-2 text-xs font-medium text-[#F8FAFC] pointer-events-none">
            <ImagePlus className="w-4 h-4 text-[#FF2E7E]" />
            <span>Drop image onto Slide {activeSlideIndex + 1}</span>
          </div>
        ) : null}
      </div>

      {/* Bottom Slide Navigation Strip */}
      <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4 h-10 bg-[#131720] border-t border-[#1E2433]">
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Previous slide"
            disabled={activeSlideIndex <= 0}
            onClick={() => onSelectSlide(Math.max(0, activeSlideIndex - 1))}
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </Button>

          <div className="flex items-center gap-1 overflow-x-auto max-w-[48vw] sm:max-w-xs px-0.5">
            {slides.map((slide) => {
              const active = slide.index === activeSlideIndex;
              return (
                <button
                  key={slide.index}
                  type="button"
                  onClick={() => onSelectSlide(slide.index)}
                  aria-label={`Go to slide ${slide.index + 1}`}
                  className={[
                    'h-6 min-w-6 px-1.5 rounded font-mono tabular-nums text-[11px] transition-colors cursor-pointer shrink-0',
                    active
                      ? 'bg-[#FF2E7E] text-white font-medium'
                      : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#1B2130]',
                  ].join(' ')}
                >
                  {slide.index + 1}
                </button>
              );
            })}
          </div>

          <Button
            variant="ghost"
            size="icon"
            aria-label="Next slide"
            disabled={activeSlideIndex >= slides.length - 1}
            onClick={() => onSelectSlide(Math.min(slides.length - 1, activeSlideIndex + 1))}
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </Button>
        </div>

        <div className="flex items-center gap-2 font-mono tabular-nums text-[11px] text-[#64748B]">
          <span>{activeSlideConfig.layout}</span>
          <span className="text-[#1E2433]">·</span>
          <span>{spec.dimensionsLabel}</span>
          <span className="text-[#1E2433]">·</span>
          <span>{Math.round(scale * 100)}%</span>
        </div>
      </div>
    </div>
  );
}
