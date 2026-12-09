import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

/** True while the browser has a connection. Native builds assume they are online. */
export function useOnline() {
  const [online, setOnline] = useState(() => Platform.OS !== 'web' || typeof navigator === 'undefined' || navigator.onLine);
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const update = () => setOnline(navigator.onLine);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);
  return online;
}

/** For one-off checks after a request fails: did it fail because the browser went offline? */
export const isOffline = () => Platform.OS === 'web' && typeof navigator !== 'undefined' && !navigator.onLine;
