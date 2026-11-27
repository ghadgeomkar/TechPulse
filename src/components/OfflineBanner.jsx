import { useOnlineStatus } from '../hooks/useOnlineStatus';
import './OfflineBanner.css';

export default function OfflineBanner() {
  const isOnline = useOnlineStatus();
  return (
    // Always mounted so screen readers announce the change; it's fixed-position, so it never shifts layout.
    <div className="offline-banner" role="status" aria-live="polite" data-visible={!isOnline}>
      {!isOnline && 'You’re offline. Showing saved stories; new data will load when you reconnect.'}
    </div>
  );
}
