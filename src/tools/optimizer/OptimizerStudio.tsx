import { Download, FolderArchive, ImagePlus, Loader2, ShieldCheck, Trash2, X } from 'lucide-react';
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
import { Slider } from '../../components/ui/Slider';
import {
  FORMAT_SPECS,
  type OptimizedImageItem,
  type OptimizerSettings,
  type OutputFormat,
} from './types';
import {
  computeSavingsPercent,
  downloadAllOptimizedZip,
  downloadSingleOptimized,
  formatBytes,
} from './utils/optimizeImage';

export interface OptimizerStudioHandle {
  downloadAllZip: () => Promise<void>;
  clearAll: () => void;
}

interface OptimizerStudioProps {
  settings: OptimizerSettings;
  items: OptimizedImageItem[];
  onUpdateSettings: (patch: Partial<OptimizerSettings>) => void;
  onAddFiles: (files: FileList | File[]) => number;
  onRemoveItem: (id: string) => void;
  onClearAll: () => void;
  onNotify: (text: string, tone?: 'success' | 'error' | 'info') => void;
  studioRef?: Ref<OptimizerStudioHandle>;
}

const FORMAT_OPTIONS: Array<{ value: OutputFormat; label: string }> = [
  { value: 'webp', label: FORMAT_SPECS.webp.label },
  { value: 'png', label: FORMAT_SPECS.png.label },
  { value: 'jpeg', label: FORMAT_SPECS.jpeg.label },
];

export function OptimizerStudio({
  settings,
  items,
  onUpdateSettings,
  onAddFiles,
  onRemoveItem,
  onClearAll,
  onNotify,
  studioRef,
}: OptimizerStudioProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [zipping, setZipping] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const stats = useMemo(() => {
    let originalTotal = 0;
    let outputTotal = 0;
    let readyCount = 0;

    for (const item of items) {
      if (item.status === 'done' && item.outputSize !== null) {
        originalTotal += item.originalSize;
        outputTotal += item.outputSize;
        readyCount += 1;
      }
    }

    return {
      originalTotal,
      outputTotal,
      readyCount,
      savedPct: computeSavingsPercent(originalTotal, outputTotal),
    };
  }, [items]);

  const handleDownloadZip = useCallback(async () => {
    if (zipping || stats.readyCount === 0) return;
    setZipping(true);
    try {
      const count = await downloadAllOptimizedZip(items);
      if (count > 0) {
        onNotify(`Downloaded ${count} optimized images as ZIP`, 'success');
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to create ZIP archive';
      onNotify(msg, 'error');
    } finally {
      setZipping(false);
    }
  }, [items, onNotify, stats.readyCount, zipping]);

  useImperativeHandle(
    studioRef,
    () => ({
      downloadAllZip: handleDownloadZip,
      clearAll: onClearAll,
    }),
    [handleDownloadZip, onClearAll],
  );

  const handleIncomingFiles = (files: FileList | File[]) => {
    const added = onAddFiles(files);
    if (added === 0) {
      onNotify('No valid image files detected', 'error');
    } else {
      onNotify(
        `Queued ${added} ${added === 1 ? 'image' : 'images'} for EXIF strip & optimization`,
        'info',
      );
    }
  };

  const handleFileInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      handleIncomingFiles(event.target.files);
    }
    event.target.value = '';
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
    if (event.dataTransfer.files && event.dataTransfer.files.length > 0) {
      handleIncomingFiles(event.dataTransfer.files);
    }
  };

  return (
    <div
      className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-hidden bg-[#0B0E14]"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Left Settings & Batch Actions Sidebar */}
      <section
        aria-label="Optimizer Settings"
        className="lg:w-[340px] xl:w-[360px] shrink-0 bg-[#131720] border-b lg:border-b-0 lg:border-r border-[#1E2433] p-3.5 flex flex-col gap-4 overflow-y-auto"
      >
        <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[#0B0E14] border border-[#1E2433]">
          <ShieldCheck className="w-4 h-4 text-[#FF2E7E] shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <div className="text-xs font-medium text-[#F8FAFC]">Auto EXIF & Metadata Strip</div>
            <div className="text-[11px] text-[#94A3B8]">
              Re-encoded locally via HTML Canvas. GPS, camera, and EXIF tags are removed.
            </div>
          </div>
        </div>

        {/* Output Format */}
        <div className="space-y-1.5">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[#94A3B8]">
            Output Format
          </div>
          <SegmentedControl
            ariaLabel="Output image format"
            options={FORMAT_OPTIONS}
            value={settings.format}
            onChange={(format) => onUpdateSettings({ format })}
          />
        </div>

        {/* Quality Slider */}
        <div className="space-y-1.5 pt-2 border-t border-[#1E2433]">
          <Slider
            id="optimizer-quality"
            label="Compression Quality"
            value={settings.quality}
            min={10}
            max={100}
            step={1}
            unit="%"
            disabled={settings.format === 'png'}
            helperText={
              settings.format === 'png'
                ? 'PNG is lossless; quality applies to WebP and JPEG.'
                : 'Lower values shrink file size further.'
            }
            onChange={(quality) => onUpdateSettings({ quality })}
          />
        </div>

        {/* Batch Summary */}
        {stats.readyCount > 0 ? (
          <div className="p-3 rounded-lg bg-[#0B0E14] border border-[#1E2433] space-y-2 font-mono text-xs">
            <div className="flex items-center justify-between text-[#94A3B8]">
              <span>Original ({stats.readyCount})</span>
              <span>{formatBytes(stats.originalTotal)}</span>
            </div>
            <div className="flex items-center justify-between text-[#F8FAFC]">
              <span>Optimized</span>
              <span>{formatBytes(stats.outputTotal)}</span>
            </div>
            <div className="pt-1.5 border-t border-[#1E2433] flex items-center justify-between">
              <span className="text-[#94A3B8]">Total Saved</span>
              <span
                className={
                  stats.savedPct > 0
                    ? 'text-[#27C93F] font-semibold'
                    : stats.savedPct < 0
                      ? 'text-[#FFBD2E]'
                      : 'text-[#94A3B8]'
                }
              >
                {stats.savedPct >= 0 ? `-${stats.savedPct}%` : `+${Math.abs(stats.savedPct)}%`}
              </span>
            </div>
          </div>
        ) : null}

        {/* Batch Actions */}
        <div className="lg:mt-auto pt-2 border-t border-[#1E2433] flex flex-col gap-2">
          <Button
            variant="primary"
            onClick={handleDownloadZip}
            disabled={stats.readyCount === 0 || zipping}
            className="w-full justify-center"
          >
            {zipping ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <FolderArchive className="w-4 h-4" />
            )}
            <span>
              {zipping
                ? 'Building ZIP...'
                : `Download All (.ZIP)${stats.readyCount > 0 ? ` · ${stats.readyCount}` : ''}`}
            </span>
          </Button>

          {items.length > 0 ? (
            <Button
              variant="danger"
              size="sm"
              onClick={onClearAll}
              className="w-full justify-center"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Batch</span>
            </Button>
          ) : null}
        </div>
      </section>

      {/* Right Batch Dropzone + Results List */}
      <section
        aria-label="Image Batch Queue"
        className="flex-1 min-w-0 min-h-0 flex flex-col overflow-y-auto p-4 sm:p-5 gap-4"
      >
        {/* Dropzone */}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className={[
            'w-full rounded-xl border-2 border-dashed transition-colors cursor-pointer flex flex-col sm:flex-row items-center justify-center gap-3 text-center sm:text-left shrink-0',
            items.length === 0 ? 'py-12 px-6' : 'py-5 px-5',
            isDragging
              ? 'border-[#FF2E7E] bg-[#FF2E7E]/10'
              : 'border-[#1E2433] bg-[#131720]/70 hover:border-[#FF2E7E]/60 hover:bg-[#131720]',
          ].join(' ')}
        >
          <div className="w-10 h-10 rounded-xl bg-[#FF2E7E]/15 border border-[#FF2E7E]/40 flex items-center justify-center shrink-0">
            <ImagePlus className="w-5 h-5 text-[#FF2E7E]" />
          </div>
          <div>
            <div className="text-sm font-semibold text-[#F8FAFC]">
              {items.length === 0
                ? 'Drop images here to strip EXIF & optimize'
                : 'Drop more images or click to add to batch'}
            </div>
            <div className="text-xs text-[#94A3B8] mt-0.5">
              Batch supports PNG, JPEG, WebP, AVIF, and GIF — 100% in-browser
            </div>
          </div>
        </button>

        {/* File Cards */}
        {items.length > 0 ? (
          <div className="space-y-2.5">
            {items.map((item) => {
              const savedPct =
                item.outputSize !== null
                  ? computeSavingsPercent(item.originalSize, item.outputSize)
                  : null;

              return (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row sm:items-center gap-3 p-3 rounded-xl bg-[#131720] border border-[#1E2433]"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <img
                      src={item.previewUrl}
                      alt={item.originalName}
                      className="w-12 h-12 rounded-lg object-cover bg-[#0B0E14] border border-[#1E2433] shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-medium text-[#F8FAFC] truncate">
                        {item.outputName}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-1 font-mono text-[11px] text-[#94A3B8]">
                        {item.width > 0 && item.height > 0 ? (
                          <span>
                            {item.width}×{item.height}
                          </span>
                        ) : null}
                        <span>{formatBytes(item.originalSize)}</span>
                        <span>→</span>
                        {item.status === 'processing' ? (
                          <span className="inline-flex items-center gap-1 text-[#FF2E7E]">
                            <Loader2 className="w-3 h-3 animate-spin" />
                            <span>processing</span>
                          </span>
                        ) : item.status === 'error' ? (
                          <span className="text-[#FF5F56]">{item.error ?? 'Error'}</span>
                        ) : item.outputSize !== null ? (
                          <span className="text-[#F8FAFC]">{formatBytes(item.outputSize)}</span>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                    {savedPct !== null && item.status === 'done' ? (
                      <span
                        className={[
                          'px-2 py-0.5 rounded-full font-mono text-[11px] font-medium border',
                          savedPct > 0
                            ? 'bg-[#27C93F]/10 text-[#27C93F] border-[#27C93F]/30'
                            : savedPct < 0
                              ? 'bg-[#FFBD2E]/10 text-[#FFBD2E] border-[#FFBD2E]/30'
                              : 'bg-[#0B0E14] text-[#94A3B8] border-[#1E2433]',
                        ].join(' ')}
                      >
                        {savedPct >= 0 ? `-${savedPct}%` : `+${Math.abs(savedPct)}%`}
                      </span>
                    ) : null}

                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={item.status !== 'done' || !item.outputBlob}
                      onClick={() => downloadSingleOptimized(item)}
                    >
                      <Download className="w-3.5 h-3.5 text-[#FF2E7E]" />
                      <span>Download</span>
                    </Button>

                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove ${item.originalName}`}
                      onClick={() => onRemoveItem(item.id)}
                    >
                      <X className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : null}
      </section>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleFileInputChange}
      />
    </div>
  );
}
