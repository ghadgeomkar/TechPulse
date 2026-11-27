import { useEffect, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import './Popover.css';

// Portal-based popover anchored under a trigger button. Closes on Esc or an outside click.
export default function Popover({ anchorRef, onClose, label, children }) {
  const popoverRef = useRef(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  // Fixed to the viewport (not the page) because our triggers live in the sticky header:
  // the popover stays attached to its button while the page scrolls underneath.
  // Position is written straight to the DOM before paint, so there's no flash at (0, 0) and no extra render.
  useLayoutEffect(() => {
    const anchor = anchorRef.current;
    const popover = popoverRef.current;
    if (!anchor || !popover) return undefined;

    const place = () => {
      const rect = anchor.getBoundingClientRect();
      popover.style.top = `${rect.bottom + 6}px`;
      popover.style.right = `${Math.max(8, document.documentElement.clientWidth - rect.right)}px`;
    };

    place();
    // The header layout changes between phone and desktop widths, so follow the button on resize.
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [anchorRef]);

  useEffect(() => {
    const anchor = anchorRef.current;
    popoverRef.current.querySelector('button, input, a[href]')?.focus();

    const close = () => {
      onCloseRef.current();
      anchor?.focus();
    };
    const onKeyDown = (event) => event.key === 'Escape' && close();
    const onPointerDown = (event) => {
      if (popoverRef.current?.contains(event.target) || anchor?.contains(event.target)) return;
      onCloseRef.current();
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [anchorRef]);

  return createPortal(
    <div ref={popoverRef} className="popover" role="dialog" aria-label={label}>
      {children}
    </div>,
    document.body,
  );
}
