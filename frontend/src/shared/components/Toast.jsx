import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { CheckCircle2, CircleAlert, X } from 'lucide-react';

const ToastContext = createContext(null);

function ToastItem({ toast, onDismiss }) {
  useEffect(() => {
    const timer = window.setTimeout(() => onDismiss(toast.id), 4000);
    return () => window.clearTimeout(timer);
  }, [toast.id, onDismiss]);

  const isError = toast.type === 'error';
  const Icon = isError ? CircleAlert : CheckCircle2;

  return <div className={`toast-enter relative flex w-[min(24rem,calc(100vw-2rem))] items-start gap-3.5 overflow-hidden rounded-xl border bg-white/95 p-4 shadow-[0_16px_44px_rgba(27,48,31,0.16)] backdrop-blur-xl ring-1 ring-black/[0.03] ${isError ? 'border-[#f1d9d4]' : 'border-[#dce9da]'}`} role={isError ? 'alert' : 'status'}>
    <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg ${isError ? 'bg-[#fff0ed] text-[#b8493e]' : 'bg-[#edf5eb] text-[#397a50]'}`}>
      <Icon size={20} strokeWidth={2.2} />
    </span>
    <div className="min-w-0 flex-1 pt-0.5">
      <p className={`text-[13px] font-bold tracking-[-0.01em] ${isError ? 'text-[#843b34]' : 'text-[#2d563a]'}`}>{isError ? 'Something went wrong' : 'Success'}</p>
      <p className="mt-1 text-[13px] leading-5 text-[#69756a]">{toast.message}</p>
    </div>
    <button className="grid h-7 w-7 shrink-0 place-items-center rounded-md text-[#899189] transition-colors hover:bg-[#f1f4ef] hover:text-[#465147]" onClick={() => onDismiss(toast.id)} aria-label="Dismiss notification"><X size={16} /></button>
    <span className={`toast-progress absolute inset-x-0 bottom-0 h-[3px] origin-left ${isError ? 'bg-[#c56b5d]' : 'bg-[#79a66d]'}`} />
  </div>;
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(0);
  const showToast = useCallback((message, type = 'success') => {
    const id = nextId.current++;
    setToasts((current) => [...current, { id, message, type }]);
  }, []);
  const dismissToast = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  return <ToastContext.Provider value={showToast}>
    {children}
    <div className="pointer-events-none fixed right-4 top-4 z-[100] grid justify-items-end gap-3" aria-live="polite">
      {toasts.map((toast) => <div key={toast.id} className="pointer-events-auto"><ToastItem toast={toast} onDismiss={dismissToast} /></div>)}
    </div>
  </ToastContext.Provider>;
}

export function useToast() {
  const showToast = useContext(ToastContext);
  if (!showToast) throw new Error('useToast must be used within a ToastProvider.');
  return showToast;
}
