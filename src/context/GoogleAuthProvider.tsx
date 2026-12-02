import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { GoogleOAuthProvider } from '@react-oauth/google';
import {
  GoogleAuthContext,
  type GoogleAuthContextValue,
  type GsiLoadStatus,
} from './googleAuthContext';

const GSI_LOAD_TIMEOUT_MS = 4500;

function hasGsiRuntime(): boolean {
  if (typeof window === 'undefined') return false;
  const googleGlobal = (window as unknown as {
    google?: { accounts?: { id?: { renderButton?: unknown } } };
  }).google;
  return typeof googleGlobal?.accounts?.id?.renderButton === 'function';
}

interface GoogleAuthProviderProps {
  clientId: string;
  children: React.ReactNode;
}

export const GoogleAuthProvider: React.FC<GoogleAuthProviderProps> = ({
  clientId,
  children,
}) => {
  const [reloadNonce, setReloadNonce] = useState(0);
  const [gsiStatus, setGsiStatus] = useState<GsiLoadStatus>(() => {
    if (!clientId) return 'blocked';
    return hasGsiRuntime() ? 'ready' : 'loading';
  });

  useEffect(() => {
    if (!clientId) {
      setGsiStatus('blocked');
      return;
    }

    if (hasGsiRuntime()) {
      setGsiStatus('ready');
      return;
    }

    const timer = window.setTimeout(() => {
      setGsiStatus((prev) => {
        if (prev === 'ready') return prev;
        return hasGsiRuntime() ? 'ready' : 'blocked';
      });
    }, GSI_LOAD_TIMEOUT_MS);

    return () => window.clearTimeout(timer);
  }, [clientId, reloadNonce]);

  const handleScriptLoadSuccess = useCallback(() => {
    // Some privacy extensions stub script loading with empty content; verify runtime exists.
    if (hasGsiRuntime()) {
      setGsiStatus('ready');
    } else {
      window.setTimeout(() => {
        setGsiStatus(hasGsiRuntime() ? 'ready' : 'blocked');
      }, 250);
    }
  }, []);

  const handleScriptLoadError = useCallback(() => {
    setGsiStatus('blocked');
  }, []);

  const retryGsiLoad = useCallback(() => {
    if (!clientId) {
      setGsiStatus('blocked');
      return;
    }

    if (typeof document !== 'undefined') {
      const existingScripts = document.querySelectorAll(
        'script[src^="https://accounts.google.com/gsi/client"]'
      );
      existingScripts.forEach((script) => script.remove());
    }

    setGsiStatus('loading');
    setReloadNonce((prev) => prev + 1);
  }, [clientId]);

  const contextValue = useMemo<GoogleAuthContextValue>(
    () => ({
      clientId,
      gsiStatus,
      retryGsiLoad,
    }),
    [clientId, gsiStatus, retryGsiLoad]
  );

  return (
    <GoogleAuthContext.Provider value={contextValue}>
      <GoogleOAuthProvider
        key={`gsi-provider-${reloadNonce}`}
        clientId={clientId}
        onScriptLoadSuccess={handleScriptLoadSuccess}
        onScriptLoadError={handleScriptLoadError}
      >
        {children}
      </GoogleOAuthProvider>
    </GoogleAuthContext.Provider>
  );
};
