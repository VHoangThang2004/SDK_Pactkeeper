import { createContext } from 'react';

export type GsiLoadStatus = 'loading' | 'ready' | 'blocked';

export interface GoogleAuthContextValue {
  clientId: string;
  gsiStatus: GsiLoadStatus;
  retryGsiLoad: () => void;
}

export const GoogleAuthContext = createContext<GoogleAuthContextValue>({
  clientId: '',
  gsiStatus: 'loading',
  retryGsiLoad: () => {},
});
