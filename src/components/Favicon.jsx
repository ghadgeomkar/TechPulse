import { useState } from 'react';
import './Favicon.css';

export default function Favicon({ domain }) {
  const [failed, setFailed] = useState(false);
  const letter = (domain?.[0] ?? '?').toUpperCase();

  if (!domain || failed) {
    return (
      <span className="favicon favicon--letter" aria-hidden="true">
        {letter}
      </span>
    );
  }

  return (
    <img
      className="favicon"
      src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=32`}
      alt=""
      // Fixed size reserves the box before the image arrives (no layout shift); lazy skips offscreen rows.
      width="16"
      height="16"
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}
