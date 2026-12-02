import { Download, FolderArchive, Loader2, Plus, Trash2, X } from 'lucide-react';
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
        `Queued ${added} ${added === 1 ? 'image' : 'images'} (EXIF stripped via Canvas)`,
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
        className="lg:w-[300px] xl:w-[320px] shrink-0 bg-[#131720] border-b lg:border-b-0 lg:border-r border-[#1E2433] p-3.5 flex flex-col gap-4 overflow-y-auto"
      >
        {/* Output Format */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#64748B]">
              Format
            </span>
            <span className="font-mono text-[10px] text-[#FF2E7E]">EXIF stripped</span>
          </div>
          <SegmentedControl
            ariaLabel="Output image format"
            options={FORMAT_OPTIONS}
            value={settings.format}
            onChange={(format) => onUpdateSettings({ format })}
          />
        </div>

        {/* Quality Slider */}
        <div className="space-y-1.5 pt-3 border-t border-[#1E2433]">
          <Slider
            id="optimizer-quality"
            label="Quality"
            value={settings.quality}
            min={10}
            max={100}
            step={1}
            unit="%"
            disabled={settings.format === 'png'}
            helperText={
              settings.format === 'png'
                ? 'PNG is lossless; quality applies to WebP and JPEG.'
                : undefined
            }
            onChange={(quality) => onUpdateSettings({ quality })}
          />
        </div>

        {/* Batch Summary */}
        {stats.readyCount > 0 ? (
          <div className="pt-3 border-t border-[#1E2433] space-y-1.5 font-mono tabular-nums text-xs">
            <div className="text-[10px] uppercase tracking-wider text-[#64748B] mb-1.5">
              Summary
            </div>
            <div className="flex items-center justify-between text-[#94A3B8]">
              <span>Input ({stats.readyCount})</span>
              <span>{formatBytes(stats.originalTotal)}</span>
            </div>
            <div className="flex items-center justify-between text-[#F8FAFC]">
              <span>Output</span>
              <span>{formatBytes(stats.outputTotal)}</span>
            </div>
            <div className="flex items-center justify-between pt-1">
              <span className="text-[#94A3B8]">Saved</span>
              <span
                className={
                  stats.savedPct > 0
                    ? 'text-[#FF2E7E] font-medium'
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
        <div className="lg:mt-auto pt-3 border-t border-[#1E2433] flex flex-col gap-2">
          <Button
            variant="primary"
            onClick={handleDownloadZip}
            disabled={stats.readyCount === 0 || zipping}
            className="w-full justify-center"
          >
            {zipping ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <FolderArchive className="w-3.5 h-3.5" />
            )}
            <span>
              {zipping
                ? 'Building ZIP…'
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

      {/* Right Batch Workspace */}
      <section
        aria-label="Image Batch Queue"
        className="flex-1 min-w-0 min-h-0 flex flex-col overflow-hidden uwu-stage-dots"
      >
        {items.length === 0 ? (
          <div className="flex-1 flex items-center justify-center p-5">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={[
                'w-full max-w-md rounded-lg border p-8 text-left transition-colors cursor-pointer bg-[#131720]/90',
                isDragging
                  ? 'border-[#FF2E7E] bg-[#131720]'
                  : 'border-[#1E2433] hover:border-[#2f394f]',
              ].join(' ')}
            >
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#1E2433]">
                <span className="text-sm font-medium text-[#F8FAFC]">
                  Drop images to optimize & strip EXIF
                </span>
                <span className="font-mono text-[11px] text-[#FF2E7E]">
                  {FORMAT_SPECS[settings.format].label}
                </span>
              </div>
              <div className="pt-3.5 flex items-center justify-between gap-2 text-xs text-[#94A3B8]">
                <span>Batch Canvas re-encode · zero uploads</span>
                <span className="text-[#F8FAFC] underline decoration-[#FF2E7E]/60 underline-offset-4">
                  Select files…
                </span>
              </div>
            </button>
          </div>
        ) : (
          <div className="flex-1 min-h-0 flex flex-col overflow-hidden bg-[#0B0E14]">
            {/* Queue toolbar */}
            <div className="shrink-0 h-10 px-4 border-b border-[#1E2433] bg-[#131720] flex items-center justify-between gap-2">
              <span className="font-mono tabular-nums text-[11px] text-[#94A3B8]">
                {items.length} {items.length === 1 ? 'file' : 'files'} in queue
              </span>
              <Button variant="ghost" size="sm" onClick={() => fileInputRef.current?.click()}>
                <Plus className="w-3.5 h-3.5 text-[#FF2E7E]" />
                <span>Add images</span>
              </Button>
            </div>

            {/* File list */}
            <div
              className={[
                'flex-1 overflow-y-auto divide-y divide-[#1E2433]',
                isDragging ? 'ring-1 ring-inset ring-[#FF2E7E]' : '',
              ].join(' ')}
            >
              {items.map((item) => {
                const savedPct =
                  item.outputSize !== null
                    ? computeSavingsPercent(item.originalSize, item.outputSize)
                    : null;

                return (
                  <div
                    key={item.id}
                    className="flex flex-col sm:flex-row sm:items-center gap-3 px-4 py-2.5 hover:bg-[#131720]/70 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <img
                        src={item.previewUrl}
                        alt={item.originalName}
                        className="w-9 h-9 rounded object-cover bg-[#131720] border border-[#1E2433] shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-medium text-[#F8FAFC] truncate">
                          {item.outputName}
                        </div>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5 font-mono tabular-nums text-[11px] text-[#64748B]">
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
                              <span>encoding</span>
                            </span>
                          ) : item.status === 'error' ? (
                            <span className="text-[#FF5F56]">{item.error ?? 'Error'}</span>
                          ) : item.outputSize !== null ? (
                            <span className="text-[#CBD5E1]">{formatBytes(item.outputSize)}</span>
                          ) : null}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                      {savedPct !== null && item.status === 'done' ? (
                        <span
                          className={[
                            'font-mono tabular-nums text-[11px] font-medium px-1.5 py-0.5 rounded',
                            savedPct > 0
                              ? 'text-[#FF2E7E] bg-[#FF2E7E]/10'
                              : savedPct < 0
                                ? 'text-[#FFBD2E] bg-[#FFBD2E]/10'
                                : 'text-[#94A3B8] bg-[#131720]',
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
                        <Download className="w-3 h-3 text-[#94A3B8]" />
                        <span>Save</span>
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
          </div>
        )}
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
