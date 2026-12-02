import { AlertCircle, CheckCircle2, Info } from 'lucide-react';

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
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm pointer-events-none"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={[
            'flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border bg-[#131720] text-xs font-medium text-[#F8FAFC] shadow-xl pointer-events-auto',
            toast.tone === 'error'
              ? 'border-[#FF5F56]/50'
              : toast.tone === 'success'
                ? 'border-[#FF2E7E]/50'
                : 'border-[#1E2433]',
          ].join(' ')}
        >
          {toast.tone === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-[#FF2E7E] shrink-0" />
          ) : toast.tone === 'error' ? (
            <AlertCircle className="w-4 h-4 text-[#FF5F56] shrink-0" />
          ) : (
            <Info className="w-4 h-4 text-[#94A3B8] shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      ))}
    </div>
  );
}
