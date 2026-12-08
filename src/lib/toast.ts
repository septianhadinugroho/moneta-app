export type ToastVariant = 'error' | 'success' | 'info';

export interface ToastPayload {
  id: number;
  message: string;
  variant: ToastVariant;
}

const TOAST_EVENT = 'moneta:toast';
let nextToastId = 1;

function emitToast(message: string, variant: ToastVariant) {
  if (typeof window === 'undefined' || !message) return;
  window.dispatchEvent(
    new CustomEvent<ToastPayload>(TOAST_EVENT, {
      detail: {
        id: nextToastId++,
        message,
        variant,
      },
    })
  );
}

export const toast = {
  error: (message: string) => emitToast(message, 'error'),
  success: (message: string) => emitToast(message, 'success'),
  info: (message: string) => emitToast(message, 'info'),
};

export function onToast(handler: (payload: ToastPayload) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const listener = (event: Event) => {
    const customEvent = event as CustomEvent<ToastPayload>;
    if (customEvent.detail) handler(customEvent.detail);
  };
  window.addEventListener(TOAST_EVENT, listener);
  return () => window.removeEventListener(TOAST_EVENT, listener);
}
