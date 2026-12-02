import { ChevronLeft, ChevronRight, ImagePlus, Plus, Trash2 } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { SegmentedControl } from '../../../components/ui/SegmentedControl';
import type {
  FullImageFit,
  SlideConfig,
  SlideData,
  SlideLayoutMode,
  SplitImagePosition,
} from '../types';

interface SingleSlideEditorProps {
  slide: SlideData;
  slideCount: number;
  slideConfig: SlideConfig;
  onSelectSlide: (index: number) => void;
  onAddSlide: () => void;
  onDeleteSlide: () => void;
  onUpdateText: (headline: string, subtitle: string) => void;
  onUpdateConfig: (patch: Partial<SlideConfig>) => void;
  onUploadImageClick: () => void;
  onClearImage: () => void;
}

const LAYOUT_OPTIONS: Array<{ value: SlideLayoutMode; label: string }> = [
  { value: 'text', label: 'Text' },
  { value: 'split', label: 'Split' },
  { value: 'full-image', label: 'Full Image' },
];

const SPLIT_POS_OPTIONS: Array<{ value: SplitImagePosition; label: string }> = [
  { value: 'top', label: 'Top' },
  { value: 'bottom', label: 'Bottom' },
  { value: 'left', label: 'Left' },
  { value: 'right', label: 'Right' },
];

const FIT_OPTIONS: Array<{ value: FullImageFit; label: string }> = [
  { value: 'fit', label: 'Fit (Contain)' },
  { value: 'fill', label: 'Fill (Cover)' },
];

export function SingleSlideEditor({
  slide,
  slideCount,
  slideConfig,
  onSelectSlide,
  onAddSlide,
  onDeleteSlide,
  onUpdateText,
  onUpdateConfig,
  onUploadImageClick,
  onClearImage,
}: SingleSlideEditorProps) {
  const showTextFields = slideConfig.layout !== 'full-image';
  const showImageFields = slideConfig.layout !== 'text';

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-y-auto">
      {/* Slide Pagination Bar */}
      <div className="flex items-center justify-between gap-2 px-3.5 h-10 border-b border-[#1E2433] shrink-0">
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Previous slide"
            disabled={slide.index <= 0}
            onClick={() => onSelectSlide(Math.max(0, slide.index - 1))}
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </Button>
          <span className="font-mono tabular-nums text-xs text-[#F8FAFC] px-1">
            Slide <span className="text-[#FF2E7E]">{slide.index + 1}</span>
            <span className="text-[#64748B]">/{slideCount}</span>
          </span>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Next slide"
            disabled={slide.index >= slideCount - 1}
            onClick={() => onSelectSlide(Math.min(slideCount - 1, slide.index + 1))}
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </Button>
        </div>

        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" onClick={onAddSlide} title="Add new slide">
            <Plus className="w-3.5 h-3.5 text-[#FF2E7E]" />
            <span>New</span>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            disabled={slideCount <= 1}
            onClick={onDeleteSlide}
            aria-label="Delete slide"
            title="Delete current slide"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      {/* Focused Slide Form */}
      <div className="p-3.5 space-y-4 flex-1">
        {/* Layout Mode */}
        <div className="space-y-1.5">
          <div className="text-[10px] font-mono uppercase tracking-wider text-[#64748B]">
            Layout
          </div>
          <SegmentedControl
            ariaLabel="Slide layout mode"
            options={LAYOUT_OPTIONS}
            value={slideConfig.layout}
            onChange={(layout) => onUpdateConfig({ layout })}
          />
        </div>

        {/* Text Inputs */}
        {showTextFields ? (
          <div className="space-y-3 pt-3 border-t border-[#1E2433]">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="slide-headline-input"
                  className="text-[10px] font-mono uppercase tracking-wider text-[#64748B]"
                >
                  Headline
                </label>
                <span className="font-mono text-[10px] text-[#64748B]">
                  <code className="text-[#FF2E7E]">*word*</code> pink
                </span>
              </div>
              <input
                id="slide-headline-input"
                type="text"
                value={slide.headline}
                onChange={(event) => onUpdateText(event.target.value, slide.subtitle)}
                placeholder="Headline with *pink* accent"
                className="w-full h-8 px-2.5 rounded-md bg-[#0B0E14] border border-[#1E2433] focus:border-[#FF2E7E] focus:outline-none font-mono text-xs text-[#F8FAFC] placeholder:text-[#64748B]"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="slide-subtitle-input"
                className="text-[10px] font-mono uppercase tracking-wider text-[#64748B]"
              >
                Caption (optional)
              </label>
              <textarea
                id="slide-subtitle-input"
                rows={3}
                value={slide.subtitle}
                onChange={(event) => onUpdateText(slide.headline, event.target.value)}
                placeholder="Optional supporting line below headline"
                className="w-full resize-none p-2.5 rounded-md bg-[#0B0E14] border border-[#1E2433] focus:border-[#FF2E7E] focus:outline-none font-mono text-xs leading-relaxed text-[#F8FAFC] placeholder:text-[#64748B]"
              />
            </div>
          </div>
        ) : null}

        {/* Image Controls */}
        {showImageFields ? (
          <div className="space-y-3 pt-3 border-t border-[#1E2433]">
            {slideConfig.layout === 'split' ? (
              <div className="space-y-1.5">
                <div className="text-[10px] font-mono uppercase tracking-wider text-[#64748B]">
                  Image Position
                </div>
                <SegmentedControl
                  ariaLabel="Split image position"
                  options={SPLIT_POS_OPTIONS}
                  value={slideConfig.splitPosition}
                  onChange={(splitPosition) => onUpdateConfig({ splitPosition })}
                />
              </div>
            ) : (
              <div className="space-y-1.5">
                <div className="text-[10px] font-mono uppercase tracking-wider text-[#64748B]">
                  Image Fit
                </div>
                <SegmentedControl
                  ariaLabel="Full image fit"
                  options={FIT_OPTIONS}
                  value={slideConfig.imageFit}
                  onChange={(imageFit) => onUpdateConfig({ imageFit })}
                />
              </div>
            )}

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#64748B]">
                  Image
                </span>
                {slideConfig.imageName ? (
                  <span className="font-mono text-[10px] text-[#FF2E7E] truncate max-w-[160px]">
                    {slideConfig.imageName}
                  </span>
                ) : (
                  <span className="font-mono text-[10px] text-[#64748B]">⌘V or drop</span>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={onUploadImageClick}
                  className="flex-1 justify-center"
                >
                  <ImagePlus className="w-3.5 h-3.5 text-[#FF2E7E]" />
                  <span>{slideConfig.imageId ? 'Replace Image' : 'Upload Image'}</span>
                </Button>
                {slideConfig.imageId ? (
                  <Button
                    variant="danger"
                    size="icon"
                    onClick={onClearImage}
                    aria-label="Remove slide image"
                    title="Remove slide image"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
