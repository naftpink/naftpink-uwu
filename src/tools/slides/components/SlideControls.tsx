import { Download, FolderArchive, ImagePlus, Loader2, Trash2 } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { SegmentedControl } from '../../../components/ui/SegmentedControl';
import { Toggle } from '../../../components/ui/Toggle';
import {
  ASPECT_RATIOS,
  type AspectRatioKey,
  type BackgroundPreset,
  type FullImageFit,
  type SlideConfig,
  type SlideLayoutMode,
  type SlideSettings,
  type SplitImagePosition,
} from '../types';

interface SlideControlsProps {
  activeSlideNumber: number;
  slideConfig: SlideConfig;
  onUpdateSlideConfig: (patch: Partial<SlideConfig>) => void;
  onUploadSlideImageClick: () => void;
  onClearSlideImage: () => void;
  settings: SlideSettings;
  onUpdateSettings: (patch: Partial<SlideSettings>) => void;
  onExportPng: () => void;
  onExportZip: () => void;
  exportingMode: 'idle' | 'png' | 'zip';
  zipProgress: string | null;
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

const ASPECT_OPTIONS: Array<{ value: AspectRatioKey; label: string; sublabel: string }> = [
  { value: '16:9', label: '16:9', sublabel: ASPECT_RATIOS['16:9'].dimensionsLabel },
  { value: '4:5', label: '4:5', sublabel: ASPECT_RATIOS['4:5'].dimensionsLabel },
  { value: '9:16', label: '9:16', sublabel: ASPECT_RATIOS['9:16'].dimensionsLabel },
];

const BACKGROUND_OPTIONS: Array<{ value: BackgroundPreset; label: string }> = [
  { value: 'matte-dark', label: 'Matte' },
  { value: 'pink-glow', label: 'Pink Glow' },
  { value: 'dark-grid', label: 'Grid' },
];

export function SlideControls({
  activeSlideNumber,
  slideConfig,
  onUpdateSlideConfig,
  onUploadSlideImageClick,
  onClearSlideImage,
  settings,
  onUpdateSettings,
  onExportPng,
  onExportZip,
  exportingMode,
  zipProgress,
}: SlideControlsProps) {
  const isBusy = exportingMode !== 'idle';
  const showImageControls = slideConfig.layout !== 'text';

  return (
    <div className="p-3.5 space-y-3.5 bg-[#131720] overflow-y-auto">
      {/* Per-Slide Layout & Image */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#64748B]">
            Slide {activeSlideNumber} Layout
          </span>
          {slideConfig.imageName ? (
            <span className="font-mono text-[10px] text-[#FF2E7E] truncate max-w-[140px]">
              {slideConfig.imageName}
            </span>
          ) : null}
        </div>

        <SegmentedControl
          ariaLabel="Active slide layout mode"
          options={LAYOUT_OPTIONS}
          value={slideConfig.layout}
          onChange={(layout) => onUpdateSlideConfig({ layout })}
        />

        {slideConfig.layout === 'split' ? (
          <SegmentedControl
            ariaLabel="Split image position"
            options={SPLIT_POS_OPTIONS}
            value={slideConfig.splitPosition}
            onChange={(splitPosition) => onUpdateSlideConfig({ splitPosition })}
          />
        ) : null}

        {slideConfig.layout === 'full-image' ? (
          <SegmentedControl
            ariaLabel="Full image fit mode"
            options={FIT_OPTIONS}
            value={slideConfig.imageFit}
            onChange={(imageFit) => onUpdateSlideConfig({ imageFit })}
          />
        ) : null}

        {showImageControls ? (
          <div className="flex items-center gap-1.5 pt-0.5">
            <Button
              variant="secondary"
              size="sm"
              onClick={onUploadSlideImageClick}
              className="flex-1 justify-center"
            >
              <ImagePlus className="w-3.5 h-3.5 text-[#FF2E7E]" />
              <span>{slideConfig.imageId ? 'Replace Image' : 'Upload Image (or ⌘V)'}</span>
            </Button>
            {slideConfig.imageId ? (
              <Button
                variant="danger"
                size="icon"
                onClick={onClearSlideImage}
                aria-label="Remove slide image"
                title="Remove slide image"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Aspect Ratio */}
      <div className="space-y-1.5 pt-2.5 border-t border-[#1E2433]">
        <div className="text-[10px] font-mono uppercase tracking-wider text-[#64748B]">
          Aspect Ratio
        </div>
        <SegmentedControl
          ariaLabel="Aspect ratio preset"
          options={ASPECT_OPTIONS}
          value={settings.aspectRatio}
          onChange={(aspectRatio) => onUpdateSettings({ aspectRatio })}
        />
      </div>

      {/* Background */}
      <div className="space-y-1.5">
        <div className="text-[10px] font-mono uppercase tracking-wider text-[#64748B]">
          Backdrop
        </div>
        <SegmentedControl
          ariaLabel="Background preset"
          options={BACKGROUND_OPTIONS}
          value={settings.background}
          onChange={(background) => onUpdateSettings({ background })}
        />
      </div>

      {/* Chrome & Overlays */}
      <div className="space-y-0.5 pt-2.5 border-t border-[#1E2433]">
        <div className="text-[10px] font-mono uppercase tracking-wider text-[#64748B] mb-1">
          Elements
        </div>
        <Toggle
          id="toggle-traffic-lights"
          label="macOS window dots"
          checked={settings.showTrafficLights}
          onChange={(showTrafficLights) => onUpdateSettings({ showTrafficLights })}
        />
        <Toggle
          id="toggle-slide-counter"
          label="Slide counter"
          checked={settings.showSlideCounter}
          onChange={(showSlideCounter) => onUpdateSettings({ showSlideCounter })}
        />
        <Toggle
          id="toggle-watermark"
          label="Corner watermark"
          checked={settings.showWatermark}
          onChange={(showWatermark) => onUpdateSettings({ showWatermark })}
        />

        {settings.showWatermark ? (
          <div className="pt-1.5">
            <input
              type="text"
              value={settings.watermarkText}
              onChange={(event) => onUpdateSettings({ watermarkText: event.target.value })}
              placeholder="@handle"
              aria-label="Watermark handle"
              className="w-full h-7 px-2.5 rounded-md bg-[#0B0E14] border border-[#1E2433] focus:border-[#FF2E7E] focus:outline-none font-mono text-xs text-[#F8FAFC] placeholder:text-[#64748B]"
            />
          </div>
        ) : null}
      </div>

      {/* Export Actions */}
      <div className="pt-3 border-t border-[#1E2433] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-2">
        <Button
          variant="secondary"
          onClick={onExportPng}
          disabled={isBusy}
          className="justify-center"
        >
          {exportingMode === 'png' ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Download className="w-3.5 h-3.5 text-[#94A3B8]" />
          )}
          <span>{exportingMode === 'png' ? 'Rendering…' : 'Download PNG'}</span>
        </Button>
        <Button
          variant="primary"
          onClick={onExportZip}
          disabled={isBusy}
          className="justify-center"
        >
          {exportingMode === 'zip' ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <FolderArchive className="w-3.5 h-3.5" />
          )}
          <span>{exportingMode === 'zip' ? (zipProgress ?? 'Zipping…') : 'Export All (.ZIP)'}</span>
        </Button>
      </div>
    </div>
  );
}
