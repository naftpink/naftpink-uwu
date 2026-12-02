import {
  type ReactNode,
  type RefObject,
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
} from 'react';
import type { ToastMessage } from '../components/ui/Toast';
import type { CodeCardStudioHandle } from '../tools/code-card/CodeCardStudio';
import { useCodeCard } from '../tools/code-card/hooks/useCodeCard';
import type { OptimizerStudioHandle } from '../tools/optimizer/OptimizerStudio';
import { useImageOptimizer } from '../tools/optimizer/hooks/useImageOptimizer';
import type { ScreenshotStudioHandle } from '../tools/screenshot/ScreenshotStudio';
import { useScreenshotTool } from '../tools/screenshot/hooks/useScreenshotTool';
import type { SlideStudioHandle } from '../tools/slides/SlideStudio';
import { useSlideStudio } from '../tools/slides/hooks/useSlideStudio';

interface UwuContextValue {
  slideStudio: ReturnType<typeof useSlideStudio>;
  screenshotTool: ReturnType<typeof useScreenshotTool>;
  imageOptimizer: ReturnType<typeof useImageOptimizer>;
  codeCard: ReturnType<typeof useCodeCard>;
  slideStudioRef: RefObject<SlideStudioHandle | null>;
  screenshotStudioRef: RefObject<ScreenshotStudioHandle | null>;
  optimizerStudioRef: RefObject<OptimizerStudioHandle | null>;
  codeCardStudioRef: RefObject<CodeCardStudioHandle | null>;
  toasts: ToastMessage[];
  notify: (text: string, tone?: ToastMessage['tone']) => void;
}

const UwuContext = createContext<UwuContextValue | null>(null);

export function UwuProvider({ children }: { children: ReactNode }) {
  const slideStudio = useSlideStudio();
  const screenshotTool = useScreenshotTool();
  const imageOptimizer = useImageOptimizer();
  const codeCard = useCodeCard();

  const slideStudioRef = useRef<SlideStudioHandle | null>(null);
  const screenshotStudioRef = useRef<ScreenshotStudioHandle | null>(null);
  const optimizerStudioRef = useRef<OptimizerStudioHandle | null>(null);
  const codeCardStudioRef = useRef<CodeCardStudioHandle | null>(null);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const toastIdRef = useRef(0);

  const notify = useCallback((text: string, tone: ToastMessage['tone'] = 'info') => {
    toastIdRef.current += 1;
    const id = toastIdRef.current;
    setToasts((prev) => [...prev, { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3200);
  }, []);

  return (
    <UwuContext.Provider
      value={{
        slideStudio,
        screenshotTool,
        imageOptimizer,
        codeCard,
        slideStudioRef,
        screenshotStudioRef,
        optimizerStudioRef,
        codeCardStudioRef,
        toasts,
        notify,
      }}
    >
      {children}
    </UwuContext.Provider>
  );
}

export function useUwu() {
  const ctx = useContext(UwuContext);
  if (!ctx) {
    throw new Error('useUwu must be used within UwuProvider');
  }
  return ctx;
}
