import {
  Download,
  Eye,
  Film,
  Loader2,
  Pause,
  Play,
  SlidersHorizontal,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  type ChangeEvent,
  type DragEvent,
  type Ref,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { Button } from '../../components/ui/Button';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { Slider } from '../../components/ui/Slider';
import type {
  EncodedGifResult,
  LoadedVideo,
  VideoGifFps,
  VideoLoopSettings,
  VideoMaxWidth,
} from './types';
import {
  type VideoEncodeProgress,
  downloadGifBlob,
  encodeVideoToGif,
  formatFileSize,
  formatTimecode,
} from './utils/encodeVideoGif';

export interface VideoLoopStudioHandle {
  encodeAndDownload: () => Promise<void>;
  clearVideo: () => void;
}

interface VideoLoopStudioProps {
  settings: VideoLoopSettings;
  video: LoadedVideo | null;
  onUpdateSettings: (patch: Partial<VideoLoopSettings>) => void;
  onLoadVideoFile: (file: File) => Promise<LoadedVideo>;
  onClearVideo: () => void;
  onNotify: (text: string, tone?: 'success' | 'error' | 'info') => void;
  studioRef?: Ref<VideoLoopStudioHandle>;
}

type MobileTab = 'preview' | 'controls';

const WIDTH_OPTIONS: Array<{ value: string; label: string }> = [
  { value: '480', label: '480px' },
  { value: '720', label: '720px' },
  { value: '1080', label: '1080px' },
];

const FPS_OPTIONS: Array<{ value: string; label: string }> = [
  { value: '8', label: '8 fps' },
  { value: '12', label: '12 fps' },
  { value: '15', label: '15 fps' },
];

export function VideoLoopStudio({
  settings,
  video,
  onUpdateSettings,
  onLoadVideoFile,
  onClearVideo,
  onNotify,
  studioRef,
}: VideoLoopStudioProps) {
  const [mobileTab, setMobileTab] = useState<MobileTab>('preview');
  const [isDragging, setIsDragging] = useState(false);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const [encoding, setEncoding] = useState(false);
  const [progress, setProgress] = useState<VideoEncodeProgress | null>(null);
  const [lastResult, setLastResult] = useState<EncodedGifResult | null>(null);

  const videoElRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Reset trim range whenever a new video loads
  useEffect(() => {
    if (video) {
      setTrimStart(0);
      setTrimEnd(Number(Math.min(video.duration, 10).toFixed(1)));
      setCurrentTime(0);
      setIsPlaying(false);
      setLastResult(null);
    } else {
      setTrimStart(0);
      setTrimEnd(0);
      setCurrentTime(0);
      setIsPlaying(false);
      setLastResult(null);
    }
  }, [video]);

  // Cancel any in-flight encode on unmount
  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const handleVideoFile = useCallback(
    async (file: File) => {
      try {
        const loaded = await onLoadVideoFile(file);
        onNotify(
          `Loaded ${loaded.name} (${loaded.width}×${loaded.height}, ${formatTimecode(loaded.duration)})`,
          'success',
        );
      } catch (error) {
        const msg = error instanceof Error ? error.message : 'Failed to load video';
        onNotify(msg, 'error');
      }
    },
    [onLoadVideoFile, onNotify],
  );

  const handleEncodeAndDownload = useCallback(async () => {
    if (!video || encoding) return;
    const controller = new AbortController();
    abortControllerRef.current = controller;
    setEncoding(true);
    setProgress({ currentFrame: 0, totalFrames: 1, percent: 0 });

    try {
      const result = await encodeVideoToGif({
        videoUrl: video.url,
        startTime: trimStart,
        endTime: trimEnd,
        maxWidth: settings.maxWidth,
        fps: settings.fps,
        signal: controller.signal,
        onProgress: setProgress,
      });

      setLastResult(result);
      downloadGifBlob(result.blob, video.name);
      onNotify(
        `Encoded ${result.frameCount}-frame GIF (${result.width}×${result.height}, ${formatFileSize(result.size)})`,
        'success',
      );
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        onNotify('GIF encoding cancelled', 'info');
      } else {
        const msg = error instanceof Error ? error.message : 'GIF encoding failed';
        onNotify(msg, 'error');
      }
    } finally {
      abortControllerRef.current = null;
      setEncoding(false);
      setProgress(null);
    }
  }, [encoding, onNotify, settings.fps, settings.maxWidth, trimEnd, trimStart, video]);

  const handleCancelEncode = () => {
    abortControllerRef.current?.abort();
  };

  useImperativeHandle(
    studioRef,
    () => ({
      encodeAndDownload: handleEncodeAndDownload,
      clearVideo: onClearVideo,
    }),
    [handleEncodeAndDownload, onClearVideo],
  );

  const handleTogglePlay = () => {
    const el = videoElRef.current;
    if (!el) return;
    if (el.paused) {
      if (el.currentTime < trimStart || el.currentTime >= trimEnd) {
        el.currentTime = trimStart;
      }
      void el.play();
    } else {
      el.pause();
    }
  };

  const handleTrimStartChange = (nextStart: number) => {
    const clamped = Math.min(nextStart, Math.max(0, trimEnd - 0.2));
    setTrimStart(Number(clamped.toFixed(1)));
    setLastResult(null);
    if (videoElRef.current) {
      videoElRef.current.currentTime = clamped;
      setCurrentTime(clamped);
    }
  };

  const handleTrimEndChange = (nextEnd: number) => {
    const maxDur = video?.duration ?? 0;
    const clamped = Math.max(nextEnd, Math.min(maxDur, trimStart + 0.2));
    setTrimEnd(Number(clamped.toFixed(1)));
    setLastResult(null);
    if (videoElRef.current) {
      videoElRef.current.currentTime = clamped;
      setCurrentTime(clamped);
    }
  };

  const handleScrub = (time: number) => {
    setCurrentTime(time);
    if (videoElRef.current) {
      videoElRef.current.currentTime = time;
    }
  };

  const handleFileInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) void handleVideoFile(file);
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
    if (file) void handleVideoFile(file);
  };

  const clipDuration = Math.max(0, trimEnd - trimStart);
  const estimatedFrames = Math.max(1, Math.round(clipDuration * settings.fps));
  const outWidth = video ? Math.min(video.width, settings.maxWidth) : settings.maxWidth;
  const outHeight = video ? Math.max(2, Math.round((video.height * outWidth) / video.width)) : 0;

  return (
    <div
      className="flex flex-col flex-1 min-h-0 overflow-hidden"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Mobile tab switcher */}
      <div className="lg:hidden grid grid-cols-2 border-b border-[#1E2433] bg-[#131720] shrink-0">
        {(
          [
            { id: 'preview', label: 'Preview', icon: Eye },
            { id: 'controls', label: 'Trim & Export', icon: SlidersHorizontal },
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
        {/* Left Controls Panel */}
        <section
          aria-label="Video to GIF Controls"
          className={[
            'lg:w-[320px] xl:w-[340px] shrink-0 flex-col min-h-0 lg:border-r border-[#1E2433] bg-[#131720] p-3.5 gap-4 overflow-y-auto',
            mobileTab === 'preview' ? 'hidden lg:flex' : 'flex flex-1 lg:flex-none',
          ].join(' ')}
        >
          {/* Upload / Clear */}
          <div className="flex items-center gap-1.5">
            <Button
              variant="secondary"
              size="sm"
              disabled={encoding}
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 justify-center"
            >
              <Upload className="w-3.5 h-3.5 text-[#94A3B8]" />
              <span>{video ? 'Replace Video' : 'Open Video'}</span>
            </Button>
            {video ? (
              <Button
                variant="danger"
                size="icon"
                disabled={encoding}
                onClick={onClearVideo}
                aria-label="Clear video"
                title="Clear video"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            ) : null}
          </div>

          {/* Trim Range */}
          <div className="space-y-3 pt-3 border-t border-[#1E2433]">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#64748B]">
                Trim Loop
              </span>
              {video ? (
                <span className="font-mono tabular-nums text-[11px] text-[#FF2E7E]">
                  {clipDuration.toFixed(1)}s · {estimatedFrames} frames
                </span>
              ) : null}
            </div>

            <Slider
              id="video-trim-start"
              label="Start"
              value={trimStart}
              min={0}
              max={video ? Number(video.duration.toFixed(1)) : 10}
              step={0.1}
              unit="s"
              disabled={!video || encoding}
              onChange={handleTrimStartChange}
            />

            <Slider
              id="video-trim-end"
              label="End"
              value={trimEnd}
              min={0}
              max={video ? Number(video.duration.toFixed(1)) : 10}
              step={0.1}
              unit="s"
              disabled={!video || encoding}
              onChange={handleTrimEndChange}
            />
          </div>

          {/* Output Width & FPS */}
          <div className="space-y-3 pt-3 border-t border-[#1E2433]">
            <div className="space-y-1.5">
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#64748B]">
                Max Width
              </div>
              <SegmentedControl
                ariaLabel="GIF max width"
                options={WIDTH_OPTIONS}
                value={String(settings.maxWidth)}
                onChange={(val) => {
                  setLastResult(null);
                  onUpdateSettings({ maxWidth: Number(val) as VideoMaxWidth });
                }}
              />
            </div>

            <div className="space-y-1.5">
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#64748B]">
                Frame Rate
              </div>
              <SegmentedControl
                ariaLabel="GIF frame rate"
                options={FPS_OPTIONS}
                value={String(settings.fps)}
                onChange={(val) => {
                  setLastResult(null);
                  onUpdateSettings({ fps: Number(val) as VideoGifFps });
                }}
              />
            </div>
          </div>

          {/* Encoding Progress Bar */}
          {encoding && progress ? (
            <div className="p-2.5 rounded-md bg-[#0B0E14] border border-[#1E2433] space-y-2">
              <div className="flex items-center justify-between font-mono tabular-nums text-[11px]">
                <span className="text-[#F8FAFC]">
                  Frame {progress.currentFrame}/{progress.totalFrames}
                </span>
                <span className="text-[#FF2E7E]">{progress.percent}%</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#1E2433] overflow-hidden">
                <div
                  className="h-full bg-[#FF2E7E] transition-[width] duration-100"
                  style={{ width: `${progress.percent}%` }}
                />
              </div>
            </div>
          ) : null}

          {/* Export Buttons */}
          <div className="lg:mt-auto pt-3 border-t border-[#1E2433] space-y-2">
            {encoding ? (
              <Button
                variant="danger"
                onClick={handleCancelEncode}
                className="w-full justify-center"
              >
                <X className="w-3.5 h-3.5" />
                <span>Cancel Encoding</span>
              </Button>
            ) : (
              <Button
                variant="primary"
                onClick={handleEncodeAndDownload}
                disabled={!video || clipDuration < 0.1}
                className="w-full justify-center"
              >
                <Film className="w-3.5 h-3.5" />
                <span>Convert & Download GIF</span>
              </Button>
            )}

            {lastResult && video && !encoding ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => downloadGifBlob(lastResult.blob, video.name)}
                className="w-full justify-center"
              >
                <Download className="w-3.5 h-3.5 text-[#94A3B8]" />
                <span>Save Again ({formatFileSize(lastResult.size)})</span>
              </Button>
            ) : null}
          </div>
        </section>

        {/* Right Preview & Scrubber Stage */}
        <section
          aria-label="Video Preview"
          className={[
            'flex-1 min-w-0 min-h-0 flex-col uwu-stage-dots relative',
            mobileTab === 'preview' ? 'flex' : 'hidden lg:flex',
          ].join(' ')}
        >
          <div className="flex-1 min-h-[260px] flex items-center justify-center p-5 overflow-hidden">
            {video ? (
              <div className="max-w-full max-h-full flex flex-col items-center justify-center">
                <video
                  ref={videoElRef}
                  src={video.url}
                  muted
                  playsInline
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  onTimeUpdate={(event) => {
                    const t = event.currentTarget.currentTime;
                    setCurrentTime(t);
                    if (t >= trimEnd && !event.currentTarget.paused) {
                      event.currentTarget.currentTime = trimStart;
                    }
                  }}
                  className="max-w-full max-h-[62vh] rounded-lg ring-1 ring-white/10 shadow-[0_24px_64px_rgba(0,0,0,0.65)] bg-black"
                />
              </div>
            ) : (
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
                    Drop a screen recording
                  </span>
                  <span className="font-mono text-[11px] text-[#FF2E7E]">.mp4 / .webm / .mov</span>
                </div>
                <div className="pt-3.5 flex items-center justify-between gap-2 text-xs text-[#94A3B8]">
                  <span>Trim & encode infinite GIF locally</span>
                  <span className="text-[#F8FAFC] underline decoration-[#FF2E7E]/60 underline-offset-4">
                    Browse…
                  </span>
                </div>
              </button>
            )}

            {isDragging && video ? (
              <div className="absolute inset-4 rounded-lg border border-[#FF2E7E] bg-[#0B0E14]/85 backdrop-blur-[2px] flex items-center justify-center text-xs font-medium text-[#F8FAFC] pointer-events-none">
                Drop video to replace
              </div>
            ) : null}
          </div>

          {/* Scrubber Bar */}
          {video ? (
            <div className="shrink-0 px-4 py-2.5 bg-[#131720] border-t border-[#1E2433] space-y-2">
              <div className="flex items-center gap-3">
                <Button
                  variant="secondary"
                  size="icon"
                  onClick={handleTogglePlay}
                  aria-label={isPlaying ? 'Pause loop preview' : 'Play loop preview'}
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                </Button>

                <div className="flex-1 relative flex items-center">
                  <div className="w-full h-1.5 rounded-full bg-[#0B0E14] relative overflow-hidden pointer-events-none">
                    <div
                      className="absolute top-0 bottom-0 bg-[#FF2E7E]/45"
                      style={{
                        left: `${(trimStart / video.duration) * 100}%`,
                        width: `${((trimEnd - trimStart) / video.duration) * 100}%`,
                      }}
                    />
                  </div>
                  <input
                    type="range"
                    aria-label="Scrub video timeline"
                    min={0}
                    max={video.duration}
                    step={0.05}
                    value={currentTime}
                    onChange={(event) => handleScrub(Number(event.target.value))}
                    className="uwu-range absolute inset-0 w-full bg-transparent cursor-pointer"
                  />
                </div>

                <span className="font-mono tabular-nums text-[11px] text-[#94A3B8] shrink-0">
                  {formatTimecode(currentTime)} / {formatTimecode(video.duration)}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 font-mono tabular-nums text-[11px] text-[#64748B]">
                <span>
                  Source {video.width}×{video.height} ({formatFileSize(video.size)})
                </span>
                <span>
                  GIF {outWidth}×{outHeight} · {settings.fps} fps
                  {encoding ? (
                    <span className="inline-flex items-center gap-1 ml-2 text-[#FF2E7E]">
                      <Loader2 className="w-3 h-3 animate-spin" />
                      encoding
                    </span>
                  ) : null}
                </span>
              </div>
            </div>
          ) : (
            <div className="shrink-0 flex items-center justify-between px-4 h-10 bg-[#131720] border-t border-[#1E2433] font-mono text-[11px] text-[#64748B]">
              <span>Ready · local HTML5 Canvas + gifenc</span>
              <span>
                {settings.maxWidth}px · {settings.fps} fps
              </span>
            </div>
          )}
        </section>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="video/mp4,video/webm,video/quicktime,video/*"
        className="hidden"
        onChange={handleFileInputChange}
      />
    </div>
  );
}
