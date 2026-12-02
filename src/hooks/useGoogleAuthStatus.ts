import { useContext } from 'react';
import { GoogleAuthContext } from '../context/googleAuthContext';

export function useGoogleAuthStatus() {
  return useContext(GoogleAuthContext);
}
