import type { CSSProperties, Ref } from 'react';
import {
  type LoadedScreenshot,
  MACOS_HEADER_HEIGHT,
  type ScreenshotBackground,
  type ScreenshotSettings,
} from '../types';

interface ScreenshotCanvasProps {
  image: LoadedScreenshot;
  settings: ScreenshotSettings;
  canvasRef?: Ref<HTMLDivElement>;
}

export function getMockupDimensions(image: LoadedScreenshot, settings: ScreenshotSettings) {
  const headerHeight = settings.frameStyle === 'macos' ? MACOS_HEADER_HEIGHT : 0;
  const borderAllowance = settings.frameStyle === 'frameless' ? 0 : 2;
  return {
    width: image.width + settings.padding * 2 + borderAllowance,
    height: image.height + headerHeight + settings.padding * 2 + borderAllowance,
  };
}

function getBackgroundStyle(bg: ScreenshotBackground): CSSProperties {
  switch (bg) {
    case 'dark-mesh':
      return {
        backgroundColor: '#0B0E14',
        backgroundImage: [
          'radial-gradient(at 18% 22%, rgba(255, 46, 126, 0.24) 0px, transparent 52%)',
          'radial-gradient(at 84% 18%, rgba(124, 58, 237, 0.22) 0px, transparent 48%)',
          'radial-gradient(at 78% 82%, rgba(56, 189, 248, 0.14) 0px, transparent 50%)',
          'radial-gradient(at 15% 86%, rgba(30, 36, 51, 0.85) 0px, transparent 55%)',
        ].join(', '),
      };
    case 'pink-violet':
      return {
        backgroundColor: '#1a1026',
        backgroundImage: 'linear-gradient(135deg, #FF2E7E 0%, #B8329B 48%, #5B21B6 100%)',
      };
    case 'solid-dark':
      return {
        backgroundColor: '#0D1117',
      };
  }
}

function getBoxShadow(intensity: number): string {
  if (intensity <= 0) return 'none';
  const t = intensity / 100;
  const y1 = Math.round(14 + t * 28);
  const blur1 = Math.round(28 + t * 64);
  const alpha1 = (0.28 + t * 0.42).toFixed(2);
  const y2 = Math.round(4 + t * 10);
  const blur2 = Math.round(10 + t * 20);
  const alpha2 = (0.18 + t * 0.22).toFixed(2);
  return `0 ${y1}px ${blur1}px rgba(0, 0, 0, ${alpha1}), 0 ${y2}px ${blur2}px rgba(0, 0, 0, ${alpha2})`;
}

export function ScreenshotCanvas({ image, settings, canvasRef }: ScreenshotCanvasProps) {
  const { width, height } = getMockupDimensions(image, settings);
  const isMacos = settings.frameStyle === 'macos';
  const isRounded = settings.frameStyle === 'rounded';
  const isFrameless = settings.frameStyle === 'frameless';

  const frameBorder = isFrameless
    ? 'none'
    : isMacos
      ? '1px solid rgba(255, 255, 255, 0.12)'
      : '1px solid rgba(255, 255, 255, 0.14)';

  return (
    <div
      ref={canvasRef}
      style={{
        width: `${width}px`,
        height: `${height}px`,
        padding: `${settings.padding}px`,
        boxSizing: 'border-box',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        position: 'relative',
        fontFamily: '"Inter", "Geist", ui-sans-serif, system-ui, sans-serif',
        ...getBackgroundStyle(settings.background),
      }}
    >
      <div
        style={{
          borderRadius: `${settings.borderRadius}px`,
          overflow: 'hidden',
          boxShadow: getBoxShadow(settings.shadowIntensity),
          border: frameBorder,
          backgroundColor: isMacos || isRounded ? '#0D1117' : 'transparent',
          display: 'flex',
          flexDirection: 'column',
          boxSizing: 'border-box',
        }}
      >
        {isMacos ? (
          <div
            style={{
              height: `${MACOS_HEADER_HEIGHT}px`,
              backgroundColor: '#131720',
              borderBottom: '1px solid #1E2433',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              padding: '0 16px',
              boxSizing: 'border-box',
              flexShrink: 0,
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: '14px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <span
                style={{
                  width: '12px',
                  height: '12px',
                  borderRadius: '9999px',
                  backgroundColor: '#FF5F56',
                  display: 'inline-block',
                }}
              />
              <span
                style={{
                  width: '12px',
                  height: '12px',
                  borderRadius: '9999px',
                  backgroundColor: '#FFBD2E',
                  display: 'inline-block',
                }}
              />
              <span
                style={{
                  width: '12px',
                  height: '12px',
                  borderRadius: '9999px',
                  backgroundColor: '#27C93F',
                  display: 'inline-block',
                }}
              />
            </div>

            {settings.windowTitle.trim() ? (
              <span
                style={{
                  fontFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
                  fontSize: '12px',
                  fontWeight: 500,
                  color: '#94A3B8',
                  maxWidth: '60%',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {settings.windowTitle.trim()}
              </span>
            ) : null}
          </div>
        ) : null}

        <img
          src={image.url}
          alt={image.name}
          width={image.width}
          height={image.height}
          style={{
            display: 'block',
            width: `${image.width}px`,
            height: `${image.height}px`,
            maxWidth: 'none',
            userSelect: 'none',
          }}
        />
      </div>
    </div>
  );
}
