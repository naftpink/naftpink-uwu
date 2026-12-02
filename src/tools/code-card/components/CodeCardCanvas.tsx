import type { CSSProperties, Ref } from 'react';
import type {
  CodeCardBackground,
  CodeCardSettings,
  GifFrameOverride,
  HighlightedLine,
} from '../types';
import { parseFocusRange } from '../utils/highlighter';

interface CodeCardCanvasProps {
  lines: HighlightedLine[];
  settings: CodeCardSettings;
  frameOverride?: GifFrameOverride | null;
  canvasRef?: Ref<HTMLDivElement>;
}

function getBackgroundStyle(bg: CodeCardBackground): CSSProperties {
  switch (bg) {
    case 'matte-dark':
      return {
        backgroundColor: '#0D1117',
      };
    case 'pink-glow':
      return {
        backgroundColor: '#0B0E14',
        backgroundImage: [
          'radial-gradient(circle at 22% 18%, rgba(255, 46, 126, 0.24) 0%, rgba(255, 46, 126, 0.05) 38%, transparent 65%)',
          'radial-gradient(circle at 82% 84%, rgba(168, 85, 247, 0.16) 0%, transparent 55%)',
        ].join(', '),
      };
    case 'pink-violet':
      return {
        backgroundColor: '#1a1026',
        backgroundImage: 'linear-gradient(135deg, #FF2E7E 0%, #B8329B 48%, #5B21B6 100%)',
      };
    case 'dark-grid':
      return {
        backgroundColor: '#0D1117',
        backgroundImage: [
          'radial-gradient(circle at 50% 50%, rgba(13, 17, 23, 0) 30%, rgba(11, 14, 20, 0.78) 100%)',
          'linear-gradient(to right, rgba(148, 163, 184, 0.09) 1px, transparent 1px)',
          'linear-gradient(to bottom, rgba(148, 163, 184, 0.09) 1px, transparent 1px)',
        ].join(', '),
        backgroundSize: '100% 100%, 36px 36px, 36px 36px',
      };
  }
}

export function CodeCardCanvas({
  lines,
  settings,
  frameOverride = null,
  canvasRef,
}: CodeCardCanvasProps) {
  const effectiveMode = frameOverride?.mode ?? settings.mode;
  const focusedSet =
    frameOverride !== null
      ? frameOverride.focusedLines
      : effectiveMode === 'focus'
        ? parseFocusRange(settings.focusRange, lines.length)
        : null;

  const hasFocusFilter = focusedSet !== null && focusedSet.size > 0;
  const showHeader = settings.showTrafficLights || settings.filename.trim().length > 0;
  const showDiffGutter = effectiveMode === 'diff';

  return (
    <div
      ref={canvasRef}
      style={{
        padding: `${settings.padding}px`,
        display: 'inline-block',
        minWidth: '580px',
        maxWidth: '880px',
        boxSizing: 'border-box',
        fontFamily: '"Inter", "Geist", ui-sans-serif, system-ui, sans-serif',
        ...getBackgroundStyle(settings.background),
      }}
    >
      <div
        style={{
          backgroundColor: '#0D1117',
          borderRadius: '14px',
          border: '1px solid rgba(255, 255, 255, 0.11)',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.58), 0 6px 18px rgba(0, 0, 0, 0.35)',
          overflow: 'hidden',
        }}
      >
        {showHeader ? (
          <div
            style={{
              height: '40px',
              padding: '0 16px',
              backgroundColor: '#131720',
              borderBottom: '1px solid #1E2433',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
            }}
          >
            {settings.showTrafficLights ? (
              <div
                style={{
                  position: 'absolute',
                  left: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '7px',
                }}
              >
                <span
                  style={{
                    width: '11px',
                    height: '11px',
                    borderRadius: '9999px',
                    backgroundColor: '#FF5F56',
                    display: 'inline-block',
                  }}
                />
                <span
                  style={{
                    width: '11px',
                    height: '11px',
                    borderRadius: '9999px',
                    backgroundColor: '#FFBD2E',
                    display: 'inline-block',
                  }}
                />
                <span
                  style={{
                    width: '11px',
                    height: '11px',
                    borderRadius: '9999px',
                    backgroundColor: '#27C93F',
                    display: 'inline-block',
                  }}
                />
              </div>
            ) : null}

            {settings.filename.trim() ? (
              <span
                style={{
                  fontFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
                  fontSize: '12px',
                  fontWeight: 500,
                  color: '#CBD5E1',
                  padding: '3px 10px',
                  borderRadius: '6px',
                  backgroundColor: '#0D1117',
                  border: '1px solid #1E2433',
                }}
              >
                {settings.filename.trim()}
              </span>
            ) : null}
          </div>
        ) : null}

        <div
          style={{
            padding: '18px 0',
            fontFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
            fontSize: '13.5px',
            lineHeight: 1.72,
            color: '#E6EDF3',
          }}
        >
          {lines.map((line) => {
            const isAdded = showDiffGutter && line.diffKind === 'added';
            const isRemoved = showDiffGutter && line.diffKind === 'removed';
            const isFocused = !hasFocusFilter || focusedSet.has(line.lineNumber);
            const isHiddenByReveal =
              frameOverride?.maxVisibleLine !== undefined &&
              line.lineNumber > frameOverride.maxVisibleLine;

            let rowBg = 'transparent';
            let rowBar = 'none';

            if (isAdded) {
              rowBg = 'rgba(39, 201, 63, 0.13)';
              rowBar = 'inset 3px 0 0 #27C93F';
            } else if (isRemoved) {
              rowBg = 'rgba(255, 46, 126, 0.14)';
              rowBar = 'inset 3px 0 0 #FF2E7E';
            } else if (hasFocusFilter && isFocused) {
              rowBg = 'rgba(255, 46, 126, 0.06)';
              rowBar = 'inset 2px 0 0 #FF2E7E';
            }

            return (
              <div
                key={line.lineNumber}
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  padding: '0 22px 0 16px',
                  backgroundColor: rowBg,
                  boxShadow: rowBar,
                  opacity: isHiddenByReveal ? 0 : isFocused ? 1 : 0.35,
                  minHeight: '23px',
                }}
              >
                {settings.showLineNumbers ? (
                  <span
                    style={{
                      width: '30px',
                      marginRight: '12px',
                      textAlign: 'right',
                      color: isAdded ? '#27C93F' : isRemoved ? '#FF2E7E' : '#475569',
                      fontSize: '12px',
                      userSelect: 'none',
                      flexShrink: 0,
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {line.lineNumber}
                  </span>
                ) : null}

                {showDiffGutter ? (
                  <span
                    style={{
                      width: '16px',
                      marginRight: '8px',
                      textAlign: 'center',
                      fontWeight: 600,
                      userSelect: 'none',
                      flexShrink: 0,
                      color: isAdded ? '#27C93F' : isRemoved ? '#FF2E7E' : 'transparent',
                    }}
                  >
                    {isAdded ? '+' : isRemoved ? '-' : ' '}
                  </span>
                ) : null}

                <span
                  style={{
                    whiteSpace: 'pre',
                    flex: 1,
                  }}
                >
                  {line.tokens.length > 0
                    ? line.tokens.map((token, idx) => (
                        <span
                          key={`${line.lineNumber}-${idx}`}
                          style={{
                            color: token.color,
                            fontStyle:
                              token.fontStyle && (token.fontStyle & 1) !== 0 ? 'italic' : undefined,
                            fontWeight:
                              token.fontStyle && (token.fontStyle & 2) !== 0 ? 600 : undefined,
                          }}
                        >
                          {token.content}
                        </span>
                      ))
                    : ' '}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
