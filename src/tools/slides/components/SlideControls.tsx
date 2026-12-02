import { Download, FolderArchive, Loader2 } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { SegmentedControl } from '../../../components/ui/SegmentedControl';
import { Toggle } from '../../../components/ui/Toggle';
import {
  ASPECT_RATIOS,
  type AspectRatioKey,
  type BackgroundPreset,
  type SlideSettings,
} from '../types';

interface SlideControlsProps {
  settings: SlideSettings;
  onUpdateSettings: (patch: Partial<SlideSettings>) => void;
  onExportPng: () => void;
  onExportZip: () => void;
  exportingMode: 'idle' | 'png' | 'zip';
  zipProgress: string | null;
}

const ASPECT_OPTIONS: Array<{ value: AspectRatioKey; label: string; sublabel: string }> = [
  { value: '16:9', label: '16:9', sublabel: ASPECT_RATIOS['16:9'].dimensionsLabel },
  { value: '4:5', label: '4:5', sublabel: ASPECT_RATIOS['4:5'].dimensionsLabel },
  { value: '9:16', label: '9:16', sublabel: ASPECT_RATIOS['9:16'].dimensionsLabel },
];

const BACKGROUND_OPTIONS: Array<{ value: BackgroundPreset; label: string }> = [
  { value: 'matte-dark', label: 'Matte Dark' },
  { value: 'pink-glow', label: 'Pink Glow' },
  { value: 'dark-grid', label: 'Dark Grid' },
];

export function SlideControls({
  settings,
  onUpdateSettings,
  onExportPng,
  onExportZip,
  exportingMode,
  zipProgress,
}: SlideControlsProps) {
  const isBusy = exportingMode !== 'idle';

  return (
    <div className="p-3.5 space-y-4 bg-[#131720] overflow-y-auto">
      {/* Aspect Ratio */}
      <div className="space-y-1.5">
        <div className="text-[11px] font-mono uppercase tracking-wider text-[#94A3B8]">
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
        <div className="text-[11px] font-mono uppercase tracking-wider text-[#94A3B8]">
          Background
        </div>
        <SegmentedControl
          ariaLabel="Background preset"
          options={BACKGROUND_OPTIONS}
          value={settings.background}
          onChange={(background) => onUpdateSettings({ background })}
        />
      </div>

      {/* Chrome & Overlays */}
      <div className="space-y-1 pt-1 border-t border-[#1E2433]">
        <div className="text-[11px] font-mono uppercase tracking-wider text-[#94A3B8] mb-1">
          Overlays
        </div>
        <Toggle
          id="toggle-traffic-lights"
          label="macOS Traffic Lights"
          description="Centered window dots above title"
          checked={settings.showTrafficLights}
          onChange={(showTrafficLights) => onUpdateSettings({ showTrafficLights })}
        />
        <Toggle
          id="toggle-slide-counter"
          label="Slide Counter"
          description="Shows current index (e.g. 1/5)"
          checked={settings.showSlideCounter}
          onChange={(showSlideCounter) => onUpdateSettings({ showSlideCounter })}
        />
        <Toggle
          id="toggle-watermark"
          label="Corner Watermark"
          description="Custom handle in bottom-left"
          checked={settings.showWatermark}
          onChange={(showWatermark) => onUpdateSettings({ showWatermark })}
        />

        {settings.showWatermark ? (
          <div className="pt-1">
            <input
              type="text"
              value={settings.watermarkText}
              onChange={(event) => onUpdateSettings({ watermarkText: event.target.value })}
              placeholder="@handle or brand"
              aria-label="Watermark handle"
              className="w-full h-8 px-2.5 rounded-md bg-[#0B0E14] border border-[#1E2433] focus:border-[#FF2E7E] focus:outline-none font-mono text-xs text-[#F8FAFC] placeholder:text-[#94A3B8]/60"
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
            <Loader2 className="w-4 h-4 animate-spin text-[#FF2E7E]" />
          ) : (
            <Download className="w-4 h-4 text-[#FF2E7E]" />
          )}
          <span>{exportingMode === 'png' ? 'Rendering...' : 'Download PNG'}</span>
        </Button>
        <Button
          variant="primary"
          onClick={onExportZip}
          disabled={isBusy}
          className="justify-center"
        >
          {exportingMode === 'zip' ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <FolderArchive className="w-4 h-4" />
          )}
          <span>
            {exportingMode === 'zip' ? (zipProgress ?? 'Zipping...') : 'Export All (.ZIP)'}
          </span>
        </Button>
      </div>
    </div>
  );
}
