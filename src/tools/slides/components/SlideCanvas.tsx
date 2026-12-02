import type { CSSProperties, Ref } from 'react';
import { ASPECT_RATIOS, type SlideData, type SlideSettings } from '../types';

interface SlideCanvasProps {
  slide: SlideData;
  totalSlides: number;
  settings: SlideSettings;
  canvasRef?: Ref<HTMLDivElement>;
}

function getBackgroundStyle(background: SlideSettings['background']): CSSProperties {
  switch (background) {
    case 'matte-dark':
      return {
        backgroundColor: '#0D1117',
      };
    case 'pink-glow':
      return {
        backgroundColor: '#0D1117',
        backgroundImage: [
          'radial-gradient(circle at 50% 42%, rgba(255, 46, 126, 0.2) 0%, rgba(255, 46, 126, 0.06) 34%, rgba(13, 17, 23, 0) 68%)',
          'radial-gradient(circle at 82% 85%, rgba(255, 46, 126, 0.08) 0%, rgba(13, 17, 23, 0) 50%)',
        ].join(', '),
      };
    case 'dark-grid':
      return {
        backgroundColor: '#0D1117',
        backgroundImage: [
          'radial-gradient(circle at 50% 50%, rgba(13, 17, 23, 0) 28%, rgba(11, 14, 20, 0.78) 100%)',
          'linear-gradient(to right, rgba(148, 163, 184, 0.085) 1px, transparent 1px)',
          'linear-gradient(to bottom, rgba(148, 163, 184, 0.085) 1px, transparent 1px)',
        ].join(', '),
        backgroundSize: '100% 100%, 64px 64px, 64px 64px',
      };
  }
}

export function SlideCanvas({ slide, totalSlides, settings, canvasRef }: SlideCanvasProps) {
  const { width, height } = ASPECT_RATIOS[settings.aspectRatio];
  const isWide = settings.aspectRatio === '16:9';
  const isTall = settings.aspectRatio === '9:16';

  const horizontalPadding = isWide ? 140 : 96;
  const verticalPadding = isWide ? 88 : isTall ? 132 : 96;
  const headlineSize = isWide ? 92 : isTall ? 82 : 76;
  const subtitleSize = isWide ? 36 : isTall ? 34 : 32;
  const dotSize = isWide ? 22 : 20;
  const dotGap = isWide ? 16 : 14;
  const footerFontSize = isWide ? 26 : 24;
  const maxContentWidth = isWide ? 1560 : 888;

  const hasHeadline = slide.headlineSegments.length > 0;

  return (
    <div
      ref={canvasRef}
      style={{
        width: `${width}px`,
        height: `${height}px`,
        padding: `${verticalPadding}px ${horizontalPadding}px`,
        fontFamily: '"Inter", "Geist", ui-sans-serif, system-ui, sans-serif',
        color: '#F8FAFC',
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        boxSizing: 'border-box',
        ...getBackgroundStyle(settings.background),
      }}
    >
      {/* Subtle inner frame border for crisp edge definition */}
      <div
        style={{
          position: 'absolute',
          inset: '24px',
          borderRadius: '24px',
          border: '1px solid rgba(255, 255, 255, 0.05)',
          pointerEvents: 'none',
        }}
      />

      {/* Center slide content */}
      <div
        style={{
          width: '100%',
          maxWidth: `${maxContentWidth}px`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          position: 'relative',
          zIndex: 1,
        }}
      >
        {settings.showTrafficLights ? (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: `${dotGap}px`,
              marginBottom: isWide ? '44px' : '40px',
            }}
          >
            <span
              style={{
                width: `${dotSize}px`,
                height: `${dotSize}px`,
                borderRadius: '9999px',
                backgroundColor: '#FF5F56',
                boxShadow: '0 0 14px rgba(255, 95, 86, 0.35)',
                display: 'inline-block',
              }}
            />
            <span
              style={{
                width: `${dotSize}px`,
                height: `${dotSize}px`,
                borderRadius: '9999px',
                backgroundColor: '#FFBD2E',
                boxShadow: '0 0 14px rgba(255, 189, 46, 0.35)',
                display: 'inline-block',
              }}
            />
            <span
              style={{
                width: `${dotSize}px`,
                height: `${dotSize}px`,
                borderRadius: '9999px',
                backgroundColor: '#27C93F',
                boxShadow: '0 0 14px rgba(39, 201, 63, 0.35)',
                display: 'inline-block',
              }}
            />
          </div>
        ) : null}

        <h2
          style={{
            margin: 0,
            fontSize: `${headlineSize}px`,
            fontWeight: 800,
            lineHeight: 1.12,
            letterSpacing: '-0.03em',
            color: hasHeadline ? '#F8FAFC' : 'rgba(148, 163, 184, 0.4)',
            wordBreak: 'break-word',
          }}
        >
          {hasHeadline
            ? slide.headlineSegments.map((segment, idx) => (
                <span
                  key={`${idx}-${segment.text}`}
                  style={segment.accent ? { color: '#FF2E7E' } : undefined}
                >
                  {segment.text}
                </span>
              ))
            : 'Untitled Slide'}
        </h2>

        {slide.subtitle ? (
          <p
            style={{
              margin: `${isWide ? 36 : 32}px 0 0 0`,
              maxWidth: isWide ? '1240px' : '780px',
              fontSize: `${subtitleSize}px`,
              fontWeight: 400,
              lineHeight: 1.48,
              letterSpacing: '-0.01em',
              color: '#94A3B8',
              whiteSpace: 'pre-line',
              wordBreak: 'break-word',
            }}
          >
            {slide.subtitle}
          </p>
        ) : null}
      </div>

      {/* Bottom corner metadata: Watermark (left) & Slide Counter (right) */}
      {(settings.showWatermark && settings.watermarkText.trim()) || settings.showSlideCounter ? (
        <div
          style={{
            position: 'absolute',
            left: `${horizontalPadding * 0.65}px`,
            right: `${horizontalPadding * 0.65}px`,
            bottom: `${verticalPadding * 0.72}px`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
            fontSize: `${footerFontSize}px`,
            fontWeight: 500,
            color: '#94A3B8',
            zIndex: 1,
          }}
        >
          <div>
            {settings.showWatermark && settings.watermarkText.trim() ? (
              <span style={{ opacity: 0.85 }}>{settings.watermarkText.trim()}</span>
            ) : null}
          </div>
          <div>
            {settings.showSlideCounter ? (
              <span
                style={{
                  padding: '8px 18px',
                  borderRadius: '9999px',
                  backgroundColor: 'rgba(19, 23, 32, 0.85)',
                  border: '1px solid #1E2433',
                  color: '#F8FAFC',
                }}
              >
                <span style={{ color: '#FF2E7E' }}>{slide.index + 1}</span>
                <span style={{ color: '#94A3B8' }}>/{totalSlides}</span>
              </span>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
