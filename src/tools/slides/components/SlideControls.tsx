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
}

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

export function SlideControls({ settings, onUpdateSettings }: SlideControlsProps) {
  return (
    <div className="p-3.5 space-y-4 bg-[#131720] overflow-y-auto flex-1">
      {/* Aspect Ratio */}
      <div className="space-y-1.5">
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
      <div className="space-y-1.5 pt-3 border-t border-[#1E2433]">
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
      <div className="space-y-1 pt-3 border-t border-[#1E2433]">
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
          <div className="pt-2">
            <input
              type="text"
              value={settings.watermarkText}
              onChange={(event) => onUpdateSettings({ watermarkText: event.target.value })}
              placeholder="@handle"
              aria-label="Watermark handle"
              className="w-full h-8 px-2.5 rounded-md bg-[#0B0E14] border border-[#1E2433] focus:border-[#FF2E7E] focus:outline-none font-mono text-xs text-[#F8FAFC] placeholder:text-[#64748B]"
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
