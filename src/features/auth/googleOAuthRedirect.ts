import type { PendingRedirect } from '../../store/authStore';

const OAUTH_TX_STORAGE_KEY = 'pactkeeper_google_oauth_tx';
const OAUTH_TX_TTL_MS = 15 * 60 * 1000;

interface StoredOAuthTx {
  state: string;
  nonce: string;
  createdAt: number;
  pendingRedirect: PendingRedirect | null;
}

export type GoogleRedirectCallbackResult =
  | { status: 'none' }
  | {
      status: 'success';
      idToken: string;
      pendingRedirect: PendingRedirect | null;
    }
  | {
      status: 'error';
      code: 'cancelled' | 'invalid_state' | 'invalid_nonce' | 'oauth_error';
      detail?: string;
    };

// Preserve the parsed result across React 19 StrictMode double-invocations on mount.
let cachedCallbackResult: GoogleRedirectCallbackResult | null = null;

function generateRandomHex(byteLength = 16): string {
  const bytes = new Uint8Array(byteLength);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function decodeJwtPayload(jwt: string): Record<string, unknown> | null {
  try {
    const parts = jwt.split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const json = atob(padded);
    return JSON.parse(json) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function getGoogleRedirectUri(): string {
  return `${window.location.origin}/login`;
}

/**
 * Initiates a full-page Google OIDC sign-in redirect (`response_type=id_token`).
 * Because this is a top-level navigation to accounts.google.com, browser ad blockers,
 * third-party iframe blockers, and popup blockers cannot intercept or freeze it.
 */
export function startGoogleRedirectLogin(
  clientId: string,
  pendingRedirect: PendingRedirect | null
): void {
  if (!clientId) {
    throw new Error('Google Client ID is not configured.');
  }

  cachedCallbackResult = null;
  const state = generateRandomHex(16);
  const nonce = generateRandomHex(16);

  const tx: StoredOAuthTx = {
    state,
    nonce,
    createdAt: Date.now(),
    pendingRedirect,
  };

  try {
    sessionStorage.setItem(OAUTH_TX_STORAGE_KEY, JSON.stringify(tx));
  } catch {
    // Ignore private-mode storage restrictions; callback will still handle gracefully.
  }

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: getGoogleRedirectUri(),
    response_type: 'id_token',
    scope: 'openid email profile',
    nonce,
    state,
    prompt: 'select_account',
  });

  window.location.assign(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
}

/**
 * Reads and validates the Google OIDC redirect callback parameters from URL hash/query,
 * immediately scrubbing the sensitive `id_token` from the address bar.
 */
export function consumeGoogleRedirectCallback(): GoogleRedirectCallbackResult {
  if (cachedCallbackResult) {
    return cachedCallbackResult;
  }

  if (typeof window === 'undefined') {
    return { status: 'none' };
  }

  const rawHash = window.location.hash.startsWith('#')
    ? window.location.hash.slice(1)
    : '';
  const hashParams = new URLSearchParams(rawHash);
  const queryParams = new URLSearchParams(window.location.search);

  const idToken = hashParams.get('id_token');
  const oauthError = hashParams.get('error') || queryParams.get('error');
  const oauthErrorDesc =
    hashParams.get('error_description') || queryParams.get('error_description') || undefined;
  const returnedState = hashParams.get('state') || queryParams.get('state');

  if (!idToken && !oauthError) {
    return { status: 'none' };
  }

  // Scrub OAuth parameters from URL immediately so id_token is never left in history.
  const cleanSearchParams = new URLSearchParams(window.location.search);
  cleanSearchParams.delete('error');
  cleanSearchParams.delete('error_description');
  cleanSearchParams.delete('state');
  const cleanQuery = cleanSearchParams.toString();
  const cleanUrl = `${window.location.pathname}${cleanQuery ? `?${cleanQuery}` : ''}`;
  window.history.replaceState(null, '', cleanUrl);

  let storedTx: StoredOAuthTx | null = null;
  try {
    const rawTx = sessionStorage.getItem(OAUTH_TX_STORAGE_KEY);
    if (rawTx) {
      storedTx = JSON.parse(rawTx) as StoredOAuthTx;
    }
    sessionStorage.removeItem(OAUTH_TX_STORAGE_KEY);
  } catch {
    storedTx = null;
  }

  if (oauthError) {
    cachedCallbackResult =
      oauthError === 'access_denied'
        ? { status: 'error', code: 'cancelled', detail: oauthErrorDesc }
        : {
            status: 'error',
            code: 'oauth_error',
            detail: oauthErrorDesc || oauthError,
          };
    return cachedCallbackResult;
  }

  if (!idToken) {
    cachedCallbackResult = { status: 'error', code: 'oauth_error' };
    return cachedCallbackResult;
  }

  if (
    !storedTx ||
    !returnedState ||
    storedTx.state !== returnedState ||
    Date.now() - storedTx.createdAt > OAUTH_TX_TTL_MS
  ) {
    cachedCallbackResult = { status: 'error', code: 'invalid_state' };
    return cachedCallbackResult;
  }

  const payload = decodeJwtPayload(idToken);
  if (!payload || payload.nonce !== storedTx.nonce) {
    cachedCallbackResult = { status: 'error', code: 'invalid_nonce' };
    return cachedCallbackResult;
  }

  cachedCallbackResult = {
    status: 'success',
    idToken,
    pendingRedirect: storedTx.pendingRedirect ?? null,
  };
  return cachedCallbackResult;
}

export function clearCachedGoogleRedirectCallback(): void {
  cachedCallbackResult = null;
}
