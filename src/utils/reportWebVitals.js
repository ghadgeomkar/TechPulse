import { onCLS, onINP, onLCP } from 'web-vitals';

// Development only (imported dynamically from main.jsx), so web-vitals never ships to users.
export function reportWebVitals() {
  const log = ({ name, value, rating }) => {
    const shown = name === 'CLS' ? value.toFixed(3) : `${Math.round(value)}ms`;
    console.info(`[web-vitals] ${name}: ${shown} (${rating})`);
  };
  onLCP(log);
  onCLS(log, { reportAllChanges: true });
  onINP(log, { reportAllChanges: true });
}
