import { createContext, useContext } from 'react';

// Context is used only for toasts: they're transient UI events, not app state worth putting in Redux.
export const ToastContext = createContext(null);

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside <ToastProvider>');
  return context;
}
