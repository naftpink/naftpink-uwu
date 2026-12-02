import {
  Code2,
  Copy,
  Download,
  Eye,
  FileCode2,
  Loader2,
  RotateCcw,
  SlidersHorizontal,
  Upload,
} from 'lucide-react';
import {
  type ChangeEvent,
  type DragEvent,
  type Ref,
  useCallback,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Button } from '../../components/ui/Button';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { Toggle } from '../../components/ui/Toggle';
import type { SvgColorMode, SvgPngSize, SvgStudioSettings, SvgStudioState } from './types';
import {
  buildReactTsxComponent,
  exportSvgAsTransparentPng,
  processSvgMarkup,
} from './utils/svgProcessor';

export interface SvgStudioHandle {
  copySvg: () => Promise<void>;
  copyTsx: () => Promise<void>;
  exportPng: () => Promise<void>;
  resetSvg: () => void;
}

interface SvgStudioProps {
  state: SvgStudioState;
  onChangeRawSvg: (rawSvg: string) => void;
  onUpdateSettings: (patch: Partial<SvgStudioSettings>) => void;
  onResetSvg: () => void;
  onNotify: (text: string, tone?: 'success' | 'error' | 'info') => void;
  studioRef?: Ref<SvgStudioHandle>;
}

type MobileTab = 'preview' | 'markup' | 'controls';

const COLOR_OPTIONS: Array<{ value: SvgColorMode; label: string }> = [
  { value: 'original', label: 'Original' },
  { value: 'currentColor', label: 'current' },
  { value: 'pink', label: '#FF2E7E' },
  { value: 'white', label: '#FFFFFF' },
];

const PNG_SIZE_OPTIONS: Array<{ value: string; label: string }> = [
  { value: '256', label: '256px' },
  { value: '512', label: '512px' },
  { value: '1024', label: '1024px' },
];

const PREVIEW_SIZES = [24, 64, 256] as const;

export function SvgStudio({
  state,
  onChangeRawSvg,
  onUpdateSettings,
  onResetSvg,
  onNotify,
  studioRef,
}: SvgStudioProps) {
  const [mobileTab, setMobileTab] = useState<MobileTab>('preview');
  const [isDragging, setIsDragging] = useState(false);
  const [exportingPng, setExportingPng] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processed = useMemo(
    () => processSvgMarkup(state.rawSvg, state.settings.colorMode, state.settings.minify),
    [state.rawSvg, state.settings.colorMode, state.settings.minify],
  );

  const handleCopySvg = useCallback(async () => {
    if (!processed.svg) return;
    try {
      await navigator.clipboard.writeText(processed.svg);
      onNotify(`Copied sanitized SVG (${processed.outputBytes} B)`, 'success');
    } catch {
      onNotify('Clipboard write failed', 'error');
    }
  }, [onNotify, processed.outputBytes, processed.svg]);

  const handleCopyTsx = useCallback(async () => {
    if (!processed.svg) return;
    try {
      const tsx = buildReactTsxComponent(processed.svg, state.settings.componentName);
      await navigator.clipboard.writeText(tsx);
      onNotify(
        `Copied React TSX component (${state.settings.componentName || 'CustomIcon'})`,
        'success',
      );
    } catch {
      onNotify('Clipboard write failed', 'error');
    }
  }, [onNotify, processed.svg, state.settings.componentName]);

  const handleExportPng = useCallback(async () => {
    if (!processed.svg || exportingPng) return;
    setExportingPng(true);
    try {
      await exportSvgAsTransparentPng(
        processed.svg,
        processed.aspectRatio,
        state.settings.pngSize,
        state.settings.componentName,
      );
      onNotify(`Exported ${state.settings.pngSize}px transparent PNG`, 'success');
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to export PNG';
      onNotify(msg, 'error');
    } finally {
      setExportingPng(false);
    }
  }, [
    exportingPng,
    onNotify,
    processed.aspectRatio,
    processed.svg,
    state.settings.componentName,
    state.settings.pngSize,
  ]);

  useImperativeHandle(
    studioRef,
    () => ({
      copySvg: handleCopySvg,
      copyTsx: handleCopyTsx,
      exportPng: handleExportPng,
      resetSvg: onResetSvg,
    }),
    [handleCopySvg, handleCopyTsx, handleExportPng, onResetSvg],
  );

  const loadSvgFile = async (file: File) => {
    if (!file.name.toLowerCase().endsWith('.svg') && file.type !== 'image/svg+xml') {
      onNotify('Please drop an .svg file', 'error');
      return;
    }
    const text = await file.text();
    onChangeRawSvg(text);
    const derivedName = file.name
      .replace(/\.svg$/i, '')
      .replace(/(^|[-_\s]+)([a-zA-Z0-9])/g, (_, __, ch: string) => ch.toUpperCase());
    if (derivedName) {
      onUpdateSettings({ componentName: `${derivedName}Icon` });
    }
    onNotify(`Loaded ${file.name}`, 'success');
  };

  const handleFileInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) void loadSvgFile(file);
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
    if (file) void loadSvgFile(file);
  };

  const savedBytes = processed.originalBytes - processed.outputBytes;
  const savedPct =
    processed.originalBytes > 0 ? Math.round((savedBytes / processed.originalBytes) * 100) : 0;

  return (
    <div
      className="flex flex-col flex-1 min-h-0 overflow-hidden"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Mobile tab switcher */}
      <div className="lg:hidden grid grid-cols-3 border-b border-[#1E2433] bg-[#131720] shrink-0">
        {(
          [
            { id: 'preview', label: 'Preview', icon: Eye },
            { id: 'markup', label: 'SVG Code', icon: Code2 },
            { id: 'controls', label: 'Transform', icon: SlidersHorizontal },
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

      {/* Main Split-Pane */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden">
        {/* Left Pane: Raw SVG Editor + Controls */}
        <section
          aria-label="SVG Markup and Controls"
          className={[
            'lg:w-[400px] xl:w-[430px] shrink-0 flex-col min-h-0 lg:border-r border-[#1E2433] bg-[#131720]',
            mobileTab === 'preview' ? 'hidden lg:flex' : 'flex flex-1 lg:flex-none',
          ].join(' ')}
        >
          {/* Raw SVG Editor */}
          <div
            className={[
              'min-h-0 flex-col',
              mobileTab === 'controls' ? 'hidden lg:flex lg:flex-1' : 'flex flex-1',
            ].join(' ')}
          >
            <div className="flex items-center justify-between gap-2 px-3.5 h-9 border-b border-[#1E2433] shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#94A3B8]">
                  SVG Source
                </span>
                {!processed.error ? (
                  <span className="font-mono tabular-nums text-[11px] text-[#64748B]">
                    {processed.outputBytes} B
                    {savedPct > 0 ? (
                      <span className="text-[#FF2E7E] ml-1">(-{savedPct}%)</span>
                    ) : null}
                  </span>
                ) : null}
              </div>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  title="Upload .svg file"
                >
                  <Upload className="w-3.5 h-3.5 text-[#94A3B8]" />
                  <span>Open</span>
                </Button>
                <Button variant="ghost" size="icon" onClick={onResetSvg} title="Reset SVG">
                  <RotateCcw className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>

            <textarea
              value={state.rawSvg}
              spellCheck={false}
              onChange={(event) => onChangeRawSvg(event.target.value)}
              placeholder="Paste raw <svg>...</svg> markup or drop an .svg file"
              className="flex-1 w-full min-h-[190px] resize-none bg-[#0B0E14]/55 p-3.5 font-mono text-[12px] leading-5 text-[#F8FAFC] placeholder:text-[#64748B] focus:outline-none"
            />
          </div>

          {/* Transform & Export Controls */}
          <div
            className={[
              'lg:border-t border-[#1E2433] p-3.5 space-y-3.5 overflow-y-auto',
              mobileTab === 'markup' ? 'hidden lg:block' : 'block flex-1 lg:flex-none',
            ].join(' ')}
          >
            <div className="space-y-1.5">
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#64748B]">
                Force Fill / Stroke
              </div>
              <SegmentedControl
                ariaLabel="Force SVG color"
                options={COLOR_OPTIONS}
                value={state.settings.colorMode}
                onChange={(colorMode) => onUpdateSettings({ colorMode })}
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-2.5 border-t border-[#1E2433]">
              <div className="space-y-1">
                <label
                  htmlFor="svg-component-name"
                  className="text-[10px] font-mono uppercase tracking-wider text-[#64748B]"
                >
                  TSX Component
                </label>
                <input
                  id="svg-component-name"
                  type="text"
                  value={state.settings.componentName}
                  onChange={(event) => onUpdateSettings({ componentName: event.target.value })}
                  placeholder="UwuIcon"
                  className="w-full h-7 px-2 rounded-md bg-[#0B0E14] border border-[#1E2433] focus:border-[#FF2E7E] focus:outline-none font-mono text-xs text-[#F8FAFC]"
                />
              </div>

              <div className="space-y-1">
                <div className="text-[10px] font-mono uppercase tracking-wider text-[#64748B]">
                  PNG Size
                </div>
                <SegmentedControl
                  ariaLabel="PNG export resolution"
                  options={PNG_SIZE_OPTIONS}
                  value={String(state.settings.pngSize)}
                  onChange={(val) => onUpdateSettings({ pngSize: Number(val) as SvgPngSize })}
                />
              </div>
            </div>

            <div className="pt-2 border-t border-[#1E2433]">
              <Toggle
                id="svg-minify-toggle"
                label="Sanitize & minify markup"
                checked={state.settings.minify}
                onChange={(minify) => onUpdateSettings({ minify })}
              />
            </div>

            <div className="pt-2.5 border-t border-[#1E2433] space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="secondary"
                  onClick={handleCopySvg}
                  disabled={!processed.svg}
                  className="justify-center"
                >
                  <Copy className="w-3.5 h-3.5 text-[#94A3B8]" />
                  <span>Copy SVG</span>
                </Button>
                <Button
                  variant="secondary"
                  onClick={handleCopyTsx}
                  disabled={!processed.svg}
                  className="justify-center"
                >
                  <FileCode2 className="w-3.5 h-3.5 text-[#94A3B8]" />
                  <span>Copy TSX</span>
                </Button>
              </div>
              <Button
                variant="primary"
                onClick={handleExportPng}
                disabled={!processed.svg || exportingPng}
                className="w-full justify-center"
              >
                {exportingPng ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Download className="w-3.5 h-3.5" />
                )}
                <span>
                  {exportingPng
                    ? 'Rasterizing…'
                    : `Export Transparent PNG (${state.settings.pngSize}px)`}
                </span>
              </Button>
            </div>
          </div>
        </section>

        {/* Right Pane: Multi-Size Preview Grid */}
        <section
          aria-label="SVG Size Preview"
          className={[
            'flex-1 min-w-0 min-h-0 flex-col bg-[#0B0E14] relative',
            mobileTab === 'preview' ? 'flex' : 'hidden lg:flex',
          ].join(' ')}
        >
          <div className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-8 flex items-center justify-center uwu-checkerboard">
            {processed.error ? (
              <div className="px-4 py-3 rounded-md bg-[#131720] border border-[#1E2433] text-xs text-[#94A3B8]">
                {processed.error}
              </div>
            ) : (
              <div className="flex flex-wrap items-end justify-center gap-6 sm:gap-10 max-w-full">
                {PREVIEW_SIZES.map((px) => (
                  <div key={px} className="flex flex-col items-center gap-2.5">
                    <div
                      className="flex items-center justify-center rounded-lg border border-[#1E2433] bg-[#0B0E14]/55 text-[#F8FAFC] p-3"
                      style={{
                        minWidth: px === 256 ? '280px' : px === 64 ? '92px' : '56px',
                        minHeight: px === 256 ? '280px' : px === 64 ? '92px' : '56px',
                      }}
                    >
                      <div
                        className="flex items-center justify-center [&>svg]:w-full [&>svg]:h-full"
                        style={{ width: `${px}px`, height: `${px}px` }}
                        // SVG markup has been sanitized via DOMParser (scripts, foreignObject, on* attrs stripped)
                        // biome-ignore lint/security/noDangerouslySetInnerHtml: sanitized SVG preview
                        dangerouslySetInnerHTML={{ __html: processed.svg }}
                      />
                    </div>
                    <span className="font-mono tabular-nums text-[11px] text-[#94A3B8]">
                      {px}×{px}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {isDragging ? (
              <div className="absolute inset-4 rounded-lg border border-[#FF2E7E] bg-[#0B0E14]/85 backdrop-blur-[2px] flex items-center justify-center text-xs font-medium text-[#F8FAFC] pointer-events-none">
                Drop .svg file to load
              </div>
            ) : null}
          </div>

          <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4 h-10 bg-[#131720] border-t border-[#1E2433] font-mono tabular-nums text-[11px] text-[#64748B]">
            <span>viewBox &ldquo;{processed.viewBox}&rdquo;</span>
            <span>
              {processed.originalBytes} B → {processed.outputBytes} B
            </span>
          </div>
        </section>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".svg,image/svg+xml"
        className="hidden"
        onChange={handleFileInputChange}
      />
    </div>
  );
}
