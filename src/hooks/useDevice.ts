import { useMemo } from 'react';

export type DeviceKind = 'android' | 'ios' | 'desktop';

function detect(userAgent: string): DeviceKind {
  if (/android/i.test(userAgent)) return 'android';
  if (/iphone|ipad|ipod/i.test(userAgent)) return 'ios';
  return 'desktop';
}

export function useDevice(): DeviceKind {
  return useMemo(() => {
    if (typeof navigator === 'undefined') return 'desktop';
    return detect(navigator.userAgent);
  }, []);
}
