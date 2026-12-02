import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '../../../components/ui/Button';
import { ASPECT_RATIOS, type SlideData, type SlideSettings } from '../types';
import { SlideCanvas } from './SlideCanvas';

interface SlidePreviewStageProps {
  slides: SlideData[];
  activeSlideIndex: number;
  onSelectSlide: (index: number) => void;
  settings: SlideSettings;
}

export function SlidePreviewStage({
  slides,
  activeSlideIndex,
  onSelectSlide,
  settings,
}: SlidePreviewStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });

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

  // Keyboard navigation for slides when not typing in an input/textarea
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

  const padding = 32;
  const availWidth = Math.max(0, stageSize.width - padding);
  const availHeight = Math.max(0, stageSize.height - padding);
  const scale =
    availWidth > 0 && availHeight > 0
      ? Math.min(availWidth / spec.width, availHeight / spec.height, 1)
      : 0.2;

  const scaledWidth = Math.round(spec.width * scale);
  const scaledHeight = Math.round(spec.height * scale);

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-[#0B0E14]">
      {/* Auto-fit scaled preview viewport */}
      <div
        ref={stageRef}
        className="flex-1 min-h-[260px] flex items-center justify-center overflow-hidden p-4 relative"
      >
        {activeSlide ? (
          <div
            className="relative rounded-xl overflow-hidden border border-[#1E2433] shadow-[0_24px_80px_rgba(0,0,0,0.65)] shrink-0"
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
              <SlideCanvas slide={activeSlide} totalSlides={slides.length} settings={settings} />
            </div>
          </div>
        ) : null}
      </div>

      {/* Bottom Slide Navigation Strip */}
      <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4 py-2.5 bg-[#131720] border-t border-[#1E2433]">
        <div className="flex items-center gap-1.5">
          <Button
            variant="secondary"
            size="icon"
            aria-label="Previous slide"
            disabled={activeSlideIndex <= 0}
            onClick={() => onSelectSlide(Math.max(0, activeSlideIndex - 1))}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>

          <div className="flex items-center gap-1 overflow-x-auto max-w-[48vw] sm:max-w-xs px-1">
            {slides.map((slide) => {
              const active = slide.index === activeSlideIndex;
              return (
                <button
                  key={slide.index}
                  type="button"
                  onClick={() => onSelectSlide(slide.index)}
                  aria-label={`Go to slide ${slide.index + 1}`}
                  className={[
                    'h-7 min-w-7 px-2 rounded-md font-mono text-xs transition-colors cursor-pointer shrink-0',
                    active
                      ? 'bg-[#FF2E7E] text-[#F8FAFC] font-semibold'
                      : 'bg-[#0B0E14] text-[#94A3B8] hover:text-[#F8FAFC] border border-[#1E2433]',
                  ].join(' ')}
                >
                  {slide.index + 1}
                </button>
              );
            })}
          </div>

          <Button
            variant="secondary"
            size="icon"
            aria-label="Next slide"
            disabled={activeSlideIndex >= slides.length - 1}
            onClick={() => onSelectSlide(Math.min(slides.length - 1, activeSlideIndex + 1))}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>

        <div className="flex items-center gap-2 font-mono text-[11px] text-[#94A3B8]">
          <span>{spec.dimensionsLabel}</span>
          <span className="text-[#1E2433]">|</span>
          <span>{Math.round(scale * 100)}% fit</span>
        </div>
      </div>
    </div>
  );
}
