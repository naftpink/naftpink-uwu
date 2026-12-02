import type { CSSProperties, Ref } from 'react';
import {
  ASPECT_RATIOS,
  DEFAULT_SLIDE_CONFIG,
  type SlideConfig,
  type SlideData,
  type SlideSettings,
} from '../types';

interface SlideCanvasProps {
  slide: SlideData;
  totalSlides: number;
  settings: SlideSettings;
  slideConfig?: SlideConfig;
  imageUrl?: string | null;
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

export function SlideCanvas({
  slide,
  totalSlides,
  settings,
  slideConfig = DEFAULT_SLIDE_CONFIG,
  imageUrl = null,
  canvasRef,
}: SlideCanvasProps) {
  const { width, height } = ASPECT_RATIOS[settings.aspectRatio];
  const isWide = settings.aspectRatio === '16:9';
  const isTall = settings.aspectRatio === '9:16';

  const horizontalPadding = isWide ? 120 : 84;
  const verticalPadding = isWide ? 84 : isTall ? 124 : 88;
  const footerHeightReserve =
    (settings.showWatermark && settings.watermarkText.trim()) || settings.showSlideCounter
      ? isWide
        ? 84
        : 80
      : 0;

  const dotSize = isWide ? 20 : 18;
  const dotGap = isWide ? 14 : 12;
  const footerFontSize = isWide ? 24 : 22;

  const hasHeadline = slide.headlineSegments.length > 0;
  const layout = slideConfig.layout;

  const renderTrafficLights = (centered: boolean) =>
    settings.showTrafficLights ? (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: centered ? 'center' : 'flex-start',
          gap: `${dotGap}px`,
          marginBottom: layout === 'split' ? '28px' : isWide ? '44px' : '40px',
        }}
      >
        <span
          style={{
            width: `${dotSize}px`,
            height: `${dotSize}px`,
            borderRadius: '9999px',
            backgroundColor: '#FF5F56',
            display: 'inline-block',
          }}
        />
        <span
          style={{
            width: `${dotSize}px`,
            height: `${dotSize}px`,
            borderRadius: '9999px',
            backgroundColor: '#FFBD2E',
            display: 'inline-block',
          }}
        />
        <span
          style={{
            width: `${dotSize}px`,
            height: `${dotSize}px`,
            borderRadius: '9999px',
            backgroundColor: '#27C93F',
            display: 'inline-block',
          }}
        />
      </div>
    ) : null;

  const renderHeadlineAndSubtitle = (opts: {
    headlineSize: number;
    subtitleSize: number;
    centered: boolean;
    maxWidth: number;
  }) => (
    <div
      style={{
        width: '100%',
        maxWidth: `${opts.maxWidth}px`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: opts.centered ? 'center' : 'flex-start',
        textAlign: opts.centered ? 'center' : 'left',
      }}
    >
      {renderTrafficLights(opts.centered)}

      <h2
        style={{
          margin: 0,
          fontSize: `${opts.headlineSize}px`,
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
            margin: `${layout === 'split' ? 24 : isWide ? 36 : 32}px 0 0 0`,
            maxWidth: opts.centered ? `${Math.round(opts.maxWidth * 0.85)}px` : '100%',
            fontSize: `${opts.subtitleSize}px`,
            fontWeight: 400,
            lineHeight: 1.46,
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
  );

  const renderImagePlaceholder = (label: string) => (
    <div
      style={{
        width: '100%',
        height: '100%',
        borderRadius: '24px',
        border: '2px dashed rgba(148, 163, 184, 0.24)',
        backgroundColor: 'rgba(19, 23, 32, 0.72)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '14px',
        color: '#94A3B8',
        fontFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
        fontSize: '26px',
        padding: '32px',
        boxSizing: 'border-box',
        textAlign: 'center',
      }}
    >
      <span style={{ color: '#FF2E7E', fontSize: '24px' }}>⌘V / Drop Image</span>
      <span style={{ fontSize: '20px', opacity: 0.75 }}>{label}</span>
    </div>
  );

  const renderFooterOverlay = () => {
    const showWatermark = settings.showWatermark && settings.watermarkText.trim().length > 0;
    if (!showWatermark && !settings.showSlideCounter) return null;

    const isOverFullImage = layout === 'full-image';

    return (
      <div
        style={{
          position: 'absolute',
          left: `${isWide ? 72 : 52}px`,
          right: `${isWide ? 72 : 52}px`,
          bottom: `${isWide ? 52 : 52}px`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
          fontSize: `${footerFontSize}px`,
          fontWeight: 500,
          color: '#94A3B8',
          zIndex: 3,
          pointerEvents: 'none',
        }}
      >
        <div>
          {showWatermark ? (
            <span
              style={
                isOverFullImage
                  ? {
                      padding: '8px 18px',
                      borderRadius: '9999px',
                      backgroundColor: 'rgba(11, 14, 20, 0.78)',
                      border: '1px solid rgba(255, 255, 255, 0.12)',
                      color: '#F8FAFC',
                    }
                  : { opacity: 0.85 }
              }
            >
              {settings.watermarkText.trim()}
            </span>
          ) : null}
        </div>
        <div>
          {settings.showSlideCounter ? (
            <span
              style={{
                padding: '8px 18px',
                borderRadius: '9999px',
                backgroundColor: isOverFullImage
                  ? 'rgba(11, 14, 20, 0.82)'
                  : 'rgba(19, 23, 32, 0.85)',
                border: isOverFullImage
                  ? '1px solid rgba(255, 255, 255, 0.14)'
                  : '1px solid #1E2433',
                color: '#F8FAFC',
              }}
            >
              <span style={{ color: '#FF2E7E' }}>{slide.index + 1}</span>
              <span style={{ color: '#94A3B8' }}>/{totalSlides}</span>
            </span>
          ) : null}
        </div>
      </div>
    );
  };

  // Full Image Mode
  if (layout === 'full-image') {
    const isFill = slideConfig.imageFit === 'fill';
    const fitPadX = isWide ? 72 : 48;
    const fitPadTop = isWide ? 60 : 64;
    const fitPadBottom = footerHeightReserve > 0 ? footerHeightReserve + 48 : fitPadTop;

    return (
      <div
        ref={canvasRef}
        style={{
          width: `${width}px`,
          height: `${height}px`,
          position: 'relative',
          overflow: 'hidden',
          boxSizing: 'border-box',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: isFill ? '0' : `${fitPadTop}px ${fitPadX}px ${fitPadBottom}px ${fitPadX}px`,
          ...getBackgroundStyle(settings.background),
        }}
      >
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={slideConfig.imageName ?? `Slide ${slide.index + 1}`}
            style={
              isFill
                ? {
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    display: 'block',
                  }
                : {
                    maxWidth: '100%',
                    maxHeight: '100%',
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain',
                    borderRadius: '20px',
                    display: 'block',
                  }
            }
          />
        ) : (
          <div style={{ width: '100%', height: '100%', padding: isFill ? '80px' : '0' }}>
            {renderImagePlaceholder(`Full Image · Slide ${slide.index + 1}`)}
          </div>
        )}

        {renderFooterOverlay()}
      </div>
    );
  }

  // Split Mode (Image + Text)
  if (layout === 'split') {
    const pos = slideConfig.splitPosition;
    const isHorizontal = pos === 'left' || pos === 'right';
    const flexDirection: CSSProperties['flexDirection'] =
      pos === 'left'
        ? 'row'
        : pos === 'right'
          ? 'row-reverse'
          : pos === 'top'
            ? 'column'
            : 'column-reverse';

    const splitGap = isWide ? 64 : 48;
    const splitHeadlineSize = isWide ? (isHorizontal ? 68 : 62) : isTall ? 64 : 56;
    const splitSubtitleSize = isWide ? 28 : 26;

    return (
      <div
        ref={canvasRef}
        style={{
          width: `${width}px`,
          height: `${height}px`,
          padding: `${verticalPadding}px ${horizontalPadding}px ${verticalPadding + footerHeightReserve}px ${horizontalPadding}px`,
          fontFamily: '"Inter", "Geist", ui-sans-serif, system-ui, sans-serif',
          color: '#F8FAFC',
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          flexDirection,
          alignItems: 'center',
          justifyContent: 'center',
          gap: `${splitGap}px`,
          boxSizing: 'border-box',
          ...getBackgroundStyle(settings.background),
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: '24px',
            borderRadius: '24px',
            border: '1px solid rgba(255, 255, 255, 0.05)',
            pointerEvents: 'none',
          }}
        />

        {/* Image Pane */}
        <div
          style={{
            flex: isHorizontal ? '1.08 1 0%' : '1.15 1 0%',
            width: isHorizontal ? 'auto' : '100%',
            height: isHorizontal ? '100%' : 'auto',
            minWidth: 0,
            minHeight: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            zIndex: 1,
          }}
        >
          {imageUrl ? (
            <div
              style={{
                width: '100%',
                height: '100%',
                borderRadius: '24px',
                overflow: 'hidden',
                backgroundColor: '#0B0E14',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                boxShadow: '0 24px 60px rgba(0, 0, 0, 0.52)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <img
                src={imageUrl}
                alt={slideConfig.imageName ?? `Slide ${slide.index + 1}`}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  display: 'block',
                }}
              />
            </div>
          ) : (
            renderImagePlaceholder(`Split (${pos}) · Slide ${slide.index + 1}`)
          )}
        </div>

        {/* Text Pane */}
        <div
          style={{
            flex: isHorizontal ? '0.92 1 0%' : '0.85 1 0%',
            width: isHorizontal ? 'auto' : '100%',
            minWidth: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: isHorizontal ? 'flex-start' : 'center',
            position: 'relative',
            zIndex: 1,
          }}
        >
          {renderHeadlineAndSubtitle({
            headlineSize: splitHeadlineSize,
            subtitleSize: splitSubtitleSize,
            centered: !isHorizontal,
            maxWidth: isHorizontal ? 760 : 920,
          })}
        </div>

        {renderFooterOverlay()}
      </div>
    );
  }

  // Default: Text Only Mode
  const headlineSize = isWide ? 92 : isTall ? 82 : 76;
  const subtitleSize = isWide ? 36 : isTall ? 34 : 32;
  const maxContentWidth = isWide ? 1560 : 888;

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
      <div
        style={{
          position: 'absolute',
          inset: '24px',
          borderRadius: '24px',
          border: '1px solid rgba(255, 255, 255, 0.05)',
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          position: 'relative',
          zIndex: 1,
        }}
      >
        {renderHeadlineAndSubtitle({
          headlineSize,
          subtitleSize,
          centered: true,
          maxWidth: maxContentWidth,
        })}
      </div>

      {renderFooterOverlay()}
    </div>
  );
}
