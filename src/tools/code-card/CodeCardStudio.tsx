import { Code2, Eye, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { type Ref, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Button } from '../../components/ui/Button';
import { CodeCardCanvas } from './components/CodeCardCanvas';
import { CodeCardControls } from './components/CodeCardControls';
import type { CodeCardSettings, CodeCardState, GifFrameOverride, HighlightedLine } from './types';
import { copyCodeCardPng, downloadCodeCardGif, downloadCodeCardPng } from './utils/exportCodeCard';
import { buildGifFrames, tokenizeCodeLines } from './utils/highlighter';

export interface CodeCardStudioHandle {
  downloadPng: () => Promise<void>;
  copyPng: () => Promise<void>;
  downloadGif: () => Promise<void>;
  resetCard: () => void;
}

interface CodeCardStudioProps {
  state: CodeCardState;
  onChangeCode: (code: string) => void;
  onUpdateSettings: (patch: Partial<CodeCardSettings>) => void;
  onResetCard: () => void;
  onNotify: (text: string, tone?: 'success' | 'error' | 'info') => void;
  studioRef?: Ref<CodeCardStudioHandle>;
}

type MobileTab = 'preview' | 'code' | 'controls';

export function CodeCardStudio({
  state,
  onChangeCode,
  onUpdateSettings,
  onResetCard,
  onNotify,
  studioRef,
}: CodeCardStudioProps) {
  const [mobileTab, setMobileTab] = useState<MobileTab>('preview');
  const [lines, setLines] = useState<HighlightedLine[]>(() =>
    state.code.split('\n').map((line, idx) => ({
      lineNumber: idx + 1,
      diffKind: 'context',
      tokens: [{ content: line }],
    })),
  );
  const [busyMode, setBusyMode] = useState<'idle' | 'png' | 'copy' | 'gif'>('idle');
  const [gifProgress, setGifProgress] = useState<string | null>(null);
  const [gifFrameOverride, setGifFrameOverride] = useState<GifFrameOverride | null>(null);

  const exportNodeRef = useRef<HTMLDivElement>(null);

  // Highlight code with Shiki whenever code, language, or mode changes
  useEffect(() => {
    let cancelled = false;
    void tokenizeCodeLines(state.code, state.settings.language, state.settings.mode)
      .then((highlighted) => {
        if (!cancelled) {
          setLines(highlighted);
        }
      })
      .catch(() => {
        // Fallback plain lines if grammar load fails
        if (!cancelled) {
          setLines(
            state.code.split('\n').map((line, idx) => ({
              lineNumber: idx + 1,
              diffKind: 'context',
              tokens: [{ content: line }],
            })),
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [state.code, state.settings.language, state.settings.mode]);

  const handleDownloadPng = useCallback(async () => {
    if (busyMode !== 'idle') return;
    const node = exportNodeRef.current;
    if (!node) return;
    setBusyMode('png');
    try {
      await downloadCodeCardPng(node, state.settings.filename);
      onNotify('Downloaded 2x PNG code card', 'success');
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to export PNG';
      onNotify(msg, 'error');
    } finally {
      setBusyMode('idle');
    }
  }, [busyMode, onNotify, state.settings.filename]);

  const handleCopyPng = useCallback(async () => {
    if (busyMode !== 'idle') return;
    const node = exportNodeRef.current;
    if (!node) return;
    setBusyMode('copy');
    try {
      await copyCodeCardPng(node);
      onNotify('Copied 2x PNG to clipboard', 'success');
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to copy PNG';
      onNotify(msg, 'error');
    } finally {
      setBusyMode('idle');
    }
  }, [busyMode, onNotify]);

  const handleDownloadGif = useCallback(async () => {
    if (busyMode !== 'idle') return;
    const frames = buildGifFrames(lines, state.settings.mode, state.settings.focusRange);
    setBusyMode('gif');
    setGifProgress(`0/${frames.length}`);
    try {
      await downloadCodeCardGif({
        frames,
        fps: state.settings.gifFps,
        filename: state.settings.filename,
        applyFrameOverride: (override) => {
          flushSync(() => {
            setGifFrameOverride(override);
          });
        },
        getExportNode: () => exportNodeRef.current,
        onProgress: (current, total) => {
          setGifProgress(`${current}/${total}`);
        },
      });
      onNotify(
        `Exported animated GIF (${frames.length} frames @ ${state.settings.gifFps} fps)`,
        'success',
      );
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to encode GIF';
      onNotify(msg, 'error');
    } finally {
      setBusyMode('idle');
      setGifProgress(null);
      setGifFrameOverride(null);
    }
  }, [
    busyMode,
    lines,
    onNotify,
    state.settings.filename,
    state.settings.focusRange,
    state.settings.gifFps,
    state.settings.mode,
  ]);

  useImperativeHandle(
    studioRef,
    () => ({
      downloadPng: handleDownloadPng,
      copyPng: handleCopyPng,
      downloadGif: handleDownloadGif,
      resetCard: onResetCard,
    }),
    [handleCopyPng, handleDownloadGif, handleDownloadPng, onResetCard],
  );

  return (
    <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
      {/* Mobile tab switcher */}
      <div className="lg:hidden grid grid-cols-3 border-b border-[#1E2433] bg-[#131720] shrink-0">
        {(
          [
            { id: 'preview', label: 'Preview', icon: Eye },
            { id: 'code', label: 'Code', icon: Code2 },
            { id: 'controls', label: 'Style & Export', icon: SlidersHorizontal },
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
        {/* Left Pane: Code Editor + Inspector */}
        <section
          aria-label="Code Editor and Settings"
          className={[
            'lg:w-[390px] xl:w-[420px] shrink-0 flex-col min-h-0 lg:border-r border-[#1E2433] bg-[#131720]',
            mobileTab === 'preview' ? 'hidden lg:flex' : 'flex flex-1 lg:flex-none',
          ].join(' ')}
        >
          {/* Code Editor */}
          <div
            className={[
              'min-h-0 flex-col',
              mobileTab === 'controls' ? 'hidden lg:flex lg:flex-1' : 'flex flex-1',
            ].join(' ')}
          >
            <div className="flex items-center justify-between gap-2 px-3.5 h-9 border-b border-[#1E2433] shrink-0">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#94A3B8]">
                  Snippet
                </span>
                <span className="font-mono tabular-nums text-[11px] text-[#64748B]">
                  {lines.length} {lines.length === 1 ? 'line' : 'lines'}
                </span>
              </div>
              <Button variant="ghost" size="icon" onClick={onResetCard} title="Reset snippet">
                <RotateCcw className="w-3.5 h-3.5" />
              </Button>
            </div>

            <textarea
              value={state.code}
              spellCheck={false}
              onChange={(event) => onChangeCode(event.target.value)}
              placeholder="Paste code here… Prefix lines with + or - in Diff mode."
              className="flex-1 w-full min-h-[200px] resize-none bg-[#0B0E14]/55 p-3.5 font-mono text-[12.5px] leading-6 text-[#F8FAFC] placeholder:text-[#64748B] focus:outline-none whitespace-pre overflow-x-auto"
            />

            {state.settings.mode === 'diff' ? (
              <div className="px-3.5 py-1.5 border-t border-[#1E2433] bg-[#131720] font-mono text-[10.5px] text-[#64748B] flex items-center gap-3 shrink-0">
                <span>
                  <code className="text-[#27C93F]">+line</code> added
                </span>
                <span>
                  <code className="text-[#FF2E7E]">-line</code> removed
                </span>
              </div>
            ) : null}
          </div>

          {/* Controls */}
          <div
            className={[
              'lg:border-t border-[#1E2433] lg:max-h-[54%] overflow-y-auto',
              mobileTab === 'code' ? 'hidden lg:block' : 'block flex-1 lg:flex-none',
            ].join(' ')}
          >
            <CodeCardControls
              settings={state.settings}
              onUpdateSettings={onUpdateSettings}
              onDownloadPng={handleDownloadPng}
              onCopyPng={handleCopyPng}
              onDownloadGif={handleDownloadGif}
              busyMode={busyMode}
              gifProgress={gifProgress}
            />
          </div>
        </section>

        {/* Right Pane: Preview Stage */}
        <section
          aria-label="Code Card Preview"
          className={[
            'flex-1 min-w-0 min-h-0 flex-col uwu-stage-dots',
            mobileTab === 'preview' ? 'flex' : 'hidden lg:flex',
          ].join(' ')}
        >
          <div className="flex-1 min-h-0 overflow-auto flex items-center justify-center p-6">
            <div className="rounded-xl overflow-hidden ring-1 ring-white/10 shadow-[0_24px_64px_rgba(0,0,0,0.65)] max-w-full overflow-x-auto">
              <CodeCardCanvas lines={lines} settings={state.settings} />
            </div>
          </div>

          <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4 h-10 bg-[#131720] border-t border-[#1E2433] font-mono tabular-nums text-[11px] text-[#64748B]">
            <span>
              {state.settings.language} · {state.settings.mode}
            </span>
            <span>PNG 2x · GIF {state.settings.gifFps} fps</span>
          </div>
        </section>
      </div>

      {/* Dedicated unscaled off-screen export target for 2x PNG and animated GIF */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          left: '-99999px',
          top: 0,
          pointerEvents: 'none',
          zIndex: -1,
        }}
      >
        <CodeCardCanvas
          canvasRef={exportNodeRef}
          lines={lines}
          settings={state.settings}
          frameOverride={gifFrameOverride}
        />
      </div>
    </div>
  );
}
