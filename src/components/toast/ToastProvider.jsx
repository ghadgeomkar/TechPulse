import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ToastContext } from './toastContext';
import './Toast.css';

let nextId = 1;

export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());

  const dismissToast = useCallback((id) => {
    clearTimeout(timersRef.current.get(id));
    timersRef.current.delete(id);
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback(
    ({ message, tone = 'info', action, duration }) => {
      const id = nextId++;
      setToasts((current) => [...current.slice(-2), { id, message, tone, action }]);
      // Toasts with an action stay longer so there's time to click it.
      const timeout = duration ?? (action ? 10000 : 4000);
      timersRef.current.set(id, setTimeout(() => dismissToast(id), timeout));
      return id;
    },
    [dismissToast],
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => timers.forEach(clearTimeout);
  }, []);

  // Stable value: consumers don't re-render when the toast list changes.
  const value = useMemo(() => ({ showToast, dismissToast }), [showToast, dismissToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {createPortal(
        <div className="toasts" role="status" aria-live="polite">
          {toasts.map((toast) => (
            <div key={toast.id} className={`toast toast--${toast.tone}`}>
              <span className="toast__message">{toast.message}</span>
              {toast.action && (
                <button
                  type="button"
                  className="button button--small"
                  onClick={() => {
                    dismissToast(toast.id);
                    toast.action.onClick();
                  }}
                >
                  {toast.action.label}
                </button>
              )}
              <button
                type="button"
                className="button button--ghost button--small"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
              >
                ✕
              </button>
            </div>
          ))}
        </div>,
        document.body,
      )}
    </ToastContext.Provider>
  );
}
