
'use client';

import { createStore, useStore } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { createContext, useContext, useState, useEffect } from 'react';

export interface LocationState {
  cinemaId: string | null;
  hasHydrated: boolean;
  setCinemaId: (cinemaId: string) => void;
  clearLocation: () => void;
  _setHasHydrated: (hydrated: boolean) => void;
}

export type LocationStore = ReturnType<typeof createLocationStore>;

export const createLocationStore = () =>
  createStore<LocationState>()(
    persist(
      (set) => ({
        cinemaId: null,
        hasHydrated: false,
        setCinemaId: (cinemaId) => set({ cinemaId }),
        clearLocation: () => set({ cinemaId: null }),
        _setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),
      }),
      {
        name: 'vista-view-location-storage',
        storage: createJSONStorage(() => localStorage),
        onRehydrateStorage: () => (state) => {
          if (state) {
            state._setHasHydrated(true);
          }
        },
      }
    )
  );

export const LocationContext = createContext<LocationStore | null>(null);

export const useLocation = () => {
  const store = useContext(LocationContext);
  if (!store) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return useStore(store);
};
