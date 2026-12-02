export interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'error' | 'info';
}

interface ToastViewportProps {
  toasts: ToastMessage[];
}

export function ToastViewport({ toasts }: ToastViewportProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-3.5 right-3.5 z-50 flex flex-col gap-1.5 max-w-sm pointer-events-none"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="flex items-center gap-2 px-3 py-2 rounded-md border border-[#252D40] bg-[#131720] text-xs text-[#F8FAFC] shadow-[0_12px_32px_rgba(0,0,0,0.55)] pointer-events-auto"
        >
          <span
            className={[
              'w-1.5 h-1.5 rounded-full shrink-0',
              toast.tone === 'error'
                ? 'bg-[#FF5F56]'
                : toast.tone === 'success'
                  ? 'bg-[#FF2E7E]'
                  : 'bg-[#94A3B8]',
            ].join(' ')}
          />
          <span>{toast.text}</span>
        </div>
      ))}
    </div>
  );
}
