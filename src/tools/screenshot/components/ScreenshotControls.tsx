import { ClipboardCopy, Download, Loader2, Trash2, Upload } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { SegmentedControl } from '../../../components/ui/SegmentedControl';
import { Slider } from '../../../components/ui/Slider';
import type { FrameStyle, ScreenshotBackground, ScreenshotSettings } from '../types';

interface ScreenshotControlsProps {
  settings: ScreenshotSettings;
  hasImage: boolean;
  onUpdateSettings: (patch: Partial<ScreenshotSettings>) => void;
  onUploadClick: () => void;
  onClearImage: () => void;
  onCopyPng: () => void;
  onDownloadPng: () => void;
  busyMode: 'idle' | 'copy' | 'download';
}

const FRAME_OPTIONS: Array<{ value: FrameStyle; label: string }> = [
  { value: 'macos', label: 'macOS' },
  { value: 'rounded', label: 'Rounded' },
  { value: 'frameless', label: 'Frameless' },
];

const BACKGROUND_OPTIONS: Array<{ value: ScreenshotBackground; label: string }> = [
  { value: 'dark-mesh', label: 'Dark Mesh' },
  { value: 'pink-violet', label: 'Pink→Violet' },
  { value: 'solid-dark', label: '#0D1117' },
];

export function ScreenshotControls({
  settings,
  hasImage,
  onUpdateSettings,
  onUploadClick,
  onClearImage,
  onCopyPng,
  onDownloadPng,
  busyMode,
}: ScreenshotControlsProps) {
  const isBusy = busyMode !== 'idle';

  return (
    <div className="p-3.5 space-y-4 bg-[#131720] overflow-y-auto h-full flex flex-col">
      {/* Image source actions */}
      <div className="flex items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={onUploadClick}
          className="flex-1 justify-center"
        >
          <Upload className="w-3.5 h-3.5 text-[#FF2E7E]" />
          <span>{hasImage ? 'Replace Image' : 'Upload Image'}</span>
        </Button>
        {hasImage ? (
          <Button
            variant="danger"
            size="icon"
            onClick={onClearImage}
            aria-label="Clear screenshot"
            title="Clear screenshot"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        ) : null}
      </div>

      {/* Frame Style */}
      <div className="space-y-2 pt-2 border-t border-[#1E2433]">
        <div className="text-[11px] font-mono uppercase tracking-wider text-[#94A3B8]">
          Window Frame
        </div>
        <SegmentedControl
          ariaLabel="Frame style"
          options={FRAME_OPTIONS}
          value={settings.frameStyle}
          onChange={(frameStyle) => onUpdateSettings({ frameStyle })}
        />

        {settings.frameStyle === 'macos' ? (
          <div className="space-y-1 pt-1">
            <label htmlFor="macos-window-title" className="text-[11px] text-[#94A3B8]">
              Window Title (optional)
            </label>
            <input
              id="macos-window-title"
              type="text"
              value={settings.windowTitle}
              onChange={(event) => onUpdateSettings({ windowTitle: event.target.value })}
              placeholder="e.g. terminal — zsh"
              className="w-full h-8 px-2.5 rounded-md bg-[#0B0E14] border border-[#1E2433] focus:border-[#FF2E7E] focus:outline-none font-mono text-xs text-[#F8FAFC] placeholder:text-[#94A3B8]/60"
            />
          </div>
        ) : null}
      </div>

      {/* Background */}
      <div className="space-y-1.5 pt-2 border-t border-[#1E2433]">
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

      {/* Geometry & Shadow Sliders */}
      <div className="space-y-3.5 pt-2 border-t border-[#1E2433]">
        <div className="text-[11px] font-mono uppercase tracking-wider text-[#94A3B8]">
          Canvas & Shadow
        </div>
        <Slider
          id="screenshot-padding"
          label="Padding"
          value={settings.padding}
          min={0}
          max={160}
          step={4}
          unit="px"
          onChange={(padding) => onUpdateSettings({ padding })}
        />
        <Slider
          id="screenshot-radius"
          label="Border Radius"
          value={settings.borderRadius}
          min={0}
          max={40}
          step={2}
          unit="px"
          onChange={(borderRadius) => onUpdateSettings({ borderRadius })}
        />
        <Slider
          id="screenshot-shadow"
          label="Shadow Intensity"
          value={settings.shadowIntensity}
          min={0}
          max={100}
          step={5}
          unit="%"
          onChange={(shadowIntensity) => onUpdateSettings({ shadowIntensity })}
        />
      </div>

      {/* Export Actions */}
      <div className="mt-auto pt-3 border-t border-[#1E2433] space-y-2">
        <Button
          variant="primary"
          onClick={onCopyPng}
          disabled={!hasImage || isBusy}
          className="w-full justify-center"
        >
          {busyMode === 'copy' ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <ClipboardCopy className="w-4 h-4" />
          )}
          <span>{busyMode === 'copy' ? 'Copying...' : 'Copy PNG to Clipboard'}</span>
        </Button>

        <Button
          variant="secondary"
          onClick={onDownloadPng}
          disabled={!hasImage || isBusy}
          className="w-full justify-center"
        >
          {busyMode === 'download' ? (
            <Loader2 className="w-4 h-4 animate-spin text-[#FF2E7E]" />
          ) : (
            <Download className="w-4 h-4 text-[#FF2E7E]" />
          )}
          <span>{busyMode === 'download' ? 'Rendering...' : 'Download PNG'}</span>
        </Button>
      </div>
    </div>
  );
}
