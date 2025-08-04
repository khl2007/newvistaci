
'use client';

import { useRef, type ReactNode } from 'react';
import { LocationContext, createLocationStore, type LocationStore } from '@/hooks/use-location-store';

export function LocationProvider({ children }: { children: ReactNode }) {
  const storeRef = useRef<LocationStore>();
  if (!storeRef.current) {
    storeRef.current = createLocationStore();
  }

  return (
    <LocationContext.Provider value={storeRef.current}>
      {children}
    </LocationContext.Provider>
  );
}
