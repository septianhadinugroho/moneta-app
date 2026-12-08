'use client';

import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { onToast, ToastPayload } from '@/lib/toast';

export default function ToastViewport() {
  const [toasts, setToasts] = useState<ToastPayload[]>([]);

  useEffect(() => {
    return onToast((item) => {
      setToasts((prev) => [...prev.slice(-2), item]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== item.id));
      }, 3600);
    });
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed top-3 left-1/2 -translate-x-1/2 w-[calc(100%-1.5rem)] max-w-[398px] z-[999] space-y-2 pointer-events-none font-sans"
    >
      {toasts.map((t) => {
        const isError = t.variant === 'error';
        const isSuccess = t.variant === 'success';

        return (
          <div
            key={t.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-2.5 p-3 rounded-2xl border shadow-xl backdrop-blur-md text-xs font-bold animate-in fade-in slide-in-from-top-2 duration-200 ${
              isError
                ? 'bg-rose-950/95 border-rose-800 text-rose-100'
                : isSuccess
                ? 'bg-emerald-950/95 border-emerald-800 text-emerald-100'
                : 'bg-slate-900/95 border-slate-700 text-slate-100'
            }`}
          >
            {isError ? (
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            ) : isSuccess ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
            )}

            <p className="flex-1 leading-snug">{t.message}</p>

            <button
              type="button"
              aria-label="Tutup notifikasi"
              onClick={() => setToasts((prev) => prev.filter((item) => item.id !== t.id))}
              className="p-0.5 rounded-lg opacity-70 hover:opacity-100 transition cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
