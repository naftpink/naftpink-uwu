import { ClipboardCopy, Download, Film, Loader2 } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { SegmentedControl } from '../../../components/ui/SegmentedControl';
import { Slider } from '../../../components/ui/Slider';
import { Toggle } from '../../../components/ui/Toggle';
import {
  CODE_LANGUAGES,
  type CardDisplayMode,
  type CodeCardBackground,
  type CodeCardSettings,
  type CodeLanguage,
  type GifFps,
} from '../types';

interface CodeCardControlsProps {
  settings: CodeCardSettings;
  onUpdateSettings: (patch: Partial<CodeCardSettings>) => void;
  onDownloadPng: () => void;
  onCopyPng: () => void;
  onDownloadGif: () => void;
  busyMode: 'idle' | 'png' | 'copy' | 'gif';
  gifProgress: string | null;
}

const MODE_OPTIONS: Array<{ value: CardDisplayMode; label: string }> = [
  { value: 'normal', label: 'Normal' },
  { value: 'diff', label: 'Diff (+/-)' },
  { value: 'focus', label: 'Focus' },
];

const BACKGROUND_OPTIONS: Array<{ value: CodeCardBackground; label: string }> = [
  { value: 'matte-dark', label: 'Matte' },
  { value: 'pink-glow', label: 'Pink Glow' },
  { value: 'pink-violet', label: 'Gradient' },
  { value: 'dark-grid', label: 'Grid' },
];

const FPS_OPTIONS: Array<{ value: string; label: string }> = [
  { value: '6', label: '6 fps' },
  { value: '8', label: '8 fps' },
  { value: '12', label: '12 fps' },
];

export function CodeCardControls({
  settings,
  onUpdateSettings,
  onDownloadPng,
  onCopyPng,
  onDownloadGif,
  busyMode,
  gifProgress,
}: CodeCardControlsProps) {
  const isBusy = busyMode !== 'idle';

  return (
    <div className="p-3.5 space-y-3.5 bg-[#131720] overflow-y-auto">
      {/* Language & Filename */}
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <label
            htmlFor="code-card-lang"
            className="text-[10px] font-mono uppercase tracking-wider text-[#64748B]"
          >
            Language
          </label>
          <select
            id="code-card-lang"
            value={settings.language}
            onChange={(event) => onUpdateSettings({ language: event.target.value as CodeLanguage })}
            className="w-full h-7 px-2 rounded-md bg-[#0B0E14] border border-[#1E2433] focus:border-[#FF2E7E] focus:outline-none text-xs text-[#F8FAFC] cursor-pointer"
          >
            {CODE_LANGUAGES.map((lang) => (
              <option key={lang.id} value={lang.id} className="bg-[#131720] text-[#F8FAFC]">
                {lang.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label
            htmlFor="code-card-filename"
            className="text-[10px] font-mono uppercase tracking-wider text-[#64748B]"
          >
            Filename Tab
          </label>
          <input
            id="code-card-filename"
            type="text"
            value={settings.filename}
            onChange={(event) => onUpdateSettings({ filename: event.target.value })}
            placeholder="index.ts"
            className="w-full h-7 px-2 rounded-md bg-[#0B0E14] border border-[#1E2433] focus:border-[#FF2E7E] focus:outline-none font-mono text-xs text-[#F8FAFC] placeholder:text-[#64748B]"
          />
        </div>
      </div>

      {/* Mode (Normal / Diff / Focus) */}
      <div className="space-y-2 pt-2.5 border-t border-[#1E2433]">
        <div className="text-[10px] font-mono uppercase tracking-wider text-[#64748B]">Mode</div>
        <SegmentedControl
          ariaLabel="Code highlight mode"
          options={MODE_OPTIONS}
          value={settings.mode}
          onChange={(mode) => onUpdateSettings({ mode })}
        />

        {settings.mode === 'focus' ? (
          <div className="space-y-1 pt-0.5">
            <label htmlFor="code-card-focus-range" className="text-[11px] text-[#94A3B8]">
              Focused lines <span className="font-mono text-[#64748B]">(e.g. 3-6 or 1-2; 4-7)</span>
            </label>
            <input
              id="code-card-focus-range"
              type="text"
              value={settings.focusRange}
              onChange={(event) => onUpdateSettings({ focusRange: event.target.value })}
              placeholder="3-6"
              className="w-full h-7 px-2.5 rounded-md bg-[#0B0E14] border border-[#1E2433] focus:border-[#FF2E7E] focus:outline-none font-mono text-xs text-[#F8FAFC] placeholder:text-[#64748B]"
            />
          </div>
        ) : null}
      </div>

      {/* Backdrop & Padding */}
      <div className="space-y-3 pt-2.5 border-t border-[#1E2433]">
        <div className="space-y-1.5">
          <div className="text-[10px] font-mono uppercase tracking-wider text-[#64748B]">
            Backdrop
          </div>
          <SegmentedControl
            ariaLabel="Card backdrop preset"
            options={BACKGROUND_OPTIONS}
            value={settings.background}
            onChange={(background) => onUpdateSettings({ background })}
          />
        </div>

        <Slider
          id="code-card-padding"
          label="Padding"
          value={settings.padding}
          min={16}
          max={96}
          step={4}
          unit="px"
          onChange={(padding) => onUpdateSettings({ padding })}
        />
      </div>

      {/* Window toggles */}
      <div className="space-y-0.5 pt-2.5 border-t border-[#1E2433]">
        <Toggle
          id="code-card-dots"
          label="macOS window dots"
          checked={settings.showTrafficLights}
          onChange={(showTrafficLights) => onUpdateSettings({ showTrafficLights })}
        />
        <Toggle
          id="code-card-linenos"
          label="Line numbers"
          checked={settings.showLineNumbers}
          onChange={(showLineNumbers) => onUpdateSettings({ showLineNumbers })}
        />
      </div>

      {/* GIF FPS & Export Actions */}
      <div className="space-y-2.5 pt-2.5 border-t border-[#1E2433]">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#64748B]">
            Export · PNG 2x / GIF
          </span>
        </div>

        <SegmentedControl
          ariaLabel="GIF frame rate"
          options={FPS_OPTIONS}
          value={String(settings.gifFps)}
          onChange={(val) => onUpdateSettings({ gifFps: Number(val) as GifFps })}
        />

        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="secondary"
            onClick={onCopyPng}
            disabled={isBusy}
            className="justify-center"
          >
            {busyMode === 'copy' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <ClipboardCopy className="w-3.5 h-3.5 text-[#94A3B8]" />
            )}
            <span>{busyMode === 'copy' ? 'Copying…' : 'Copy PNG'}</span>
          </Button>
          <Button
            variant="secondary"
            onClick={onDownloadPng}
            disabled={isBusy}
            className="justify-center"
          >
            {busyMode === 'png' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5 text-[#94A3B8]" />
            )}
            <span>{busyMode === 'png' ? 'Rendering…' : 'PNG (2x)'}</span>
          </Button>
        </div>

        <Button
          variant="primary"
          onClick={onDownloadGif}
          disabled={isBusy}
          className="w-full justify-center"
        >
          {busyMode === 'gif' ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Film className="w-3.5 h-3.5" />
          )}
          <span>
            {busyMode === 'gif' ? `Encoding ${gifProgress ?? 'GIF…'}` : 'Download Animated GIF'}
          </span>
        </Button>
      </div>
    </div>
  );
}
