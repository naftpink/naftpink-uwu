import {
  Navigate,
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
} from '@tanstack/react-router';
import { RootLayout } from './components/layout/RootLayout';
import { useUwu } from './context/UwuContext';
import { STORAGE_KEYS, readLocalStorage } from './lib/storage';
import { CodeCardStudio } from './tools/code-card/CodeCardStudio';
import { OptimizerStudio } from './tools/optimizer/OptimizerStudio';
import { ScreenshotStudio } from './tools/screenshot/ScreenshotStudio';
import { SlideStudio } from './tools/slides/SlideStudio';
import { SvgStudio } from './tools/svg-studio/SvgStudio';
import { VideoLoopStudio } from './tools/video-loop/VideoLoopStudio';
import { getToolPathById, isValidToolId } from './types/app';

function SlidesRoutePage() {
  const { slideStudio, slideStudioRef, notify } = useUwu();
  return (
    <SlideStudio
      studioRef={slideStudioRef}
      state={slideStudio.state}
      slides={slideStudio.slides}
      activeSlideIndex={slideStudio.activeSlideIndex}
      imageUrls={slideStudio.imageUrls}
      getSlideConfig={slideStudio.getSlideConfig}
      onSelectSlide={slideStudio.setActiveSlideIndex}
      onChangeMarkdown={slideStudio.setMarkdown}
      onUpdateSlideText={slideStudio.updateSlideText}
      onAddSlide={slideStudio.addSlide}
      onDeleteSlide={slideStudio.deleteSlide}
      onUpdateSettings={slideStudio.updateSettings}
      onUpdateSlideConfig={slideStudio.updateSlideConfig}
      onSetSlideImage={slideStudio.setSlideImage}
      onClearSlideImage={slideStudio.clearSlideImage}
      onResetDeck={() => {
        slideStudio.resetDeck();
        notify('Deck reset to starter template', 'info');
      }}
      onNotify={notify}
    />
  );
}

function ScreenshotRoutePage() {
  const { screenshotTool, screenshotStudioRef, notify } = useUwu();
  return (
    <ScreenshotStudio
      studioRef={screenshotStudioRef}
      settings={screenshotTool.settings}
      image={screenshotTool.image}
      onUpdateSettings={screenshotTool.updateSettings}
      onLoadImageFile={screenshotTool.loadImageFile}
      onClearImage={screenshotTool.clearImage}
      onNotify={notify}
    />
  );
}

function OptimizerRoutePage() {
  const { imageOptimizer, optimizerStudioRef, notify } = useUwu();
  return (
    <OptimizerStudio
      studioRef={optimizerStudioRef}
      settings={imageOptimizer.settings}
      items={imageOptimizer.items}
      onUpdateSettings={imageOptimizer.updateSettings}
      onAddFiles={imageOptimizer.addFiles}
      onRemoveItem={imageOptimizer.removeItem}
      onClearAll={imageOptimizer.clearAll}
      onNotify={notify}
    />
  );
}

function CodeCardRoutePage() {
  const { codeCard, codeCardStudioRef, notify } = useUwu();
  return (
    <CodeCardStudio
      studioRef={codeCardStudioRef}
      state={codeCard.state}
      onChangeCode={codeCard.setCode}
      onUpdateSettings={codeCard.updateSettings}
      onResetCard={() => {
        codeCard.resetCard();
        notify('Snippet reset to default', 'info');
      }}
      onNotify={notify}
    />
  );
}

function SvgStudioRoutePage() {
  const { svgStudio, svgStudioRef, notify } = useUwu();
  return (
    <SvgStudio
      studioRef={svgStudioRef}
      state={svgStudio.state}
      onChangeRawSvg={svgStudio.setRawSvg}
      onUpdateSettings={svgStudio.updateSettings}
      onResetSvg={() => {
        svgStudio.resetSvg();
        notify('SVG reset to default icon', 'info');
      }}
      onNotify={notify}
    />
  );
}

function VideoLoopRoutePage() {
  const { videoLoop, videoLoopStudioRef, notify } = useUwu();
  return (
    <VideoLoopStudio
      studioRef={videoLoopStudioRef}
      settings={videoLoop.settings}
      video={videoLoop.video}
      onUpdateSettings={videoLoop.updateSettings}
      onLoadVideoFile={videoLoop.loadVideoFile}
      onClearVideo={videoLoop.clearVideo}
      onNotify={notify}
    />
  );
}

const rootRoute = createRootRoute({
  component: RootLayout,
  notFoundComponent: () => <Navigate to="/slides" replace />,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  beforeLoad: () => {
    const saved = readLocalStorage<unknown>(STORAGE_KEYS.ACTIVE_TOOL, 'slides');
    const target = isValidToolId(saved) ? getToolPathById(saved) : '/slides';
    throw redirect({ to: target, replace: true });
  },
});

const slidesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/slides',
  component: SlidesRoutePage,
});

const screenshotRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/screenshot',
  component: ScreenshotRoutePage,
});

const optimizerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/optimizer',
  component: OptimizerRoutePage,
});

const codeCardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/code-card',
  component: CodeCardRoutePage,
});

const svgStudioRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/svg-studio',
  component: SvgStudioRoutePage,
});

const videoLoopRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/video-loop',
  component: VideoLoopRoutePage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  slidesRoute,
  screenshotRoute,
  optimizerRoute,
  codeCardRoute,
  svgStudioRoute,
  videoLoopRoute,
]);

export const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
