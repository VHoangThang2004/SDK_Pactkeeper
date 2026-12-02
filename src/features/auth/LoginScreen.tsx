import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  KeyRound,
  CheckCircle2,
  LogIn,
  ArrowLeft,
  Moon,
  Sun,
  Languages,
  ExternalLink,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Center } from '@astryxdesign/core/Center';
import { Divider } from '@astryxdesign/core/Divider';
import { Heading } from '@astryxdesign/core/Heading';
import { Icon } from '@astryxdesign/core/Icon';
import { IconButton } from '@astryxdesign/core/IconButton';
import { HStack, VStack } from '@astryxdesign/core/Layout';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { useGoogleAuthStatus } from '../../hooks/useGoogleAuthStatus';
import { useThemeMode } from '../../hooks/useThemeMode';
import { useAuthStore } from '../../store/authStore';
import { useLegalModalStore } from '../../store/legalModalStore';
import { useTranslation } from '../../core/i18n';
import { loginUseCase, loginWithGoogleUseCase } from './di';
import {
  clearCachedGoogleRedirectCallback,
  consumeGoogleRedirectCallback,
  startGoogleRedirectLogin,
} from './googleOAuthRedirect';

const GOOGLE_BTN_HOST_ID = 'pactkeeper-google-btn-host';
const IFRAME_WATCHDOG_MS = 1800;
const POPUP_WATCHDOG_MS = 1800;
const POPUP_FOCUS_POLL_MS = 180;

function hasVisibleGoogleIframe(host: HTMLElement | null): boolean {
  if (!host) return false;
  const iframe = host.querySelector('iframe');
  if (!iframe) return false;
  const style = window.getComputedStyle(iframe);
  if (
    style.display === 'none' ||
    style.visibility === 'hidden' ||
    Number.parseFloat(style.opacity) === 0 ||
    style.pointerEvents === 'none'
  ) {
    return false;
  }
  const rect = iframe.getBoundingClientRect();
  return rect.width >= 80 && rect.height >= 24;
}

export const LoginScreen: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleAuthenticating, setIsGoogleAuthenticating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [usePasswordLogin, setUsePasswordLogin] = useState(false);
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);
  const [isIframeBlocked, setIsIframeBlocked] = useState(false);
  const [isPopupBlocked, setIsPopupBlocked] = useState(false);

  const { clientId, gsiStatus, retryGsiLoad } = useGoogleAuthStatus();
  const { login, pendingRedirect, setPendingRedirect } = useAuthStore();
  const openLegal = useLegalModalStore((s) => s.openLegal);
  const { mode, toggleMode } = useThemeMode();
  const { t, isVietnamese, toggleLanguage } = useTranslation();
  const navigate = useNavigate();

  const isLoadingRef = useRef(false);
  const redirectProcessedRef = useRef(false);
  const clickWatchdogTimerRef = useRef<number | null>(null);
  const focusPollIntervalRef = useRef<number | null>(null);
  const popupTookFocusRef = useRef(false);
  const hasPendingGoogleClickRef = useRef(false);

  useEffect(() => {
    isLoadingRef.current = isLoading || isGoogleAuthenticating;
  }, [isLoading, isGoogleAuthenticating]);

  const gameScenes = useMemo(
    () => [
      {
        id: 'awaken',
        num: '01',
        src: '/game-assets/hero-awaken.png',
        title: t('topup.scene1Label'),
      },
      {
        id: 'briefing',
        num: '02',
        src: '/game-assets/hero-briefing.png',
        title: t('topup.scene2Label'),
      },
      {
        id: 'eye',
        num: '03',
        src: '/game-assets/hero-eye.png',
        title: t('topup.scene3Label'),
      },
    ],
    [t]
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSceneIndex((prev) => (prev + 1) % 3);
    }, 6000);
    return () => window.clearInterval(timer);
  }, []);

  const clearClickWatchdog = useCallback(() => {
    if (clickWatchdogTimerRef.current !== null) {
      window.clearTimeout(clickWatchdogTimerRef.current);
      clickWatchdogTimerRef.current = null;
    }
    if (focusPollIntervalRef.current !== null) {
      window.clearInterval(focusPollIntervalRef.current);
      focusPollIntervalRef.current = null;
    }
    hasPendingGoogleClickRef.current = false;
  }, []);

  const startPopupWatchdog = useCallback(() => {
    if (isLoadingRef.current) return;

    // A second click while no popup took focus immediately surfaces the direct fallback.
    if (hasPendingGoogleClickRef.current && !popupTookFocusRef.current) {
      clearClickWatchdog();
      setIsPopupBlocked(true);
      return;
    }

    clearClickWatchdog();
    popupTookFocusRef.current = false;
    hasPendingGoogleClickRef.current = true;

    // Poll document.hasFocus(): clicking an iframe keeps document.hasFocus() === true,
    // whereas opening a real Google OAuth popup window moves focus out of the tab (false).
    focusPollIntervalRef.current = window.setInterval(() => {
      if (!document.hasFocus() || document.visibilityState === 'hidden') {
        popupTookFocusRef.current = true;
        clearClickWatchdog();
      }
    }, POPUP_FOCUS_POLL_MS);

    clickWatchdogTimerRef.current = window.setTimeout(() => {
      const popupOpened =
        popupTookFocusRef.current ||
        !document.hasFocus() ||
        document.visibilityState === 'hidden';
      if (!popupOpened && !isLoadingRef.current) {
        setIsPopupBlocked(true);
      }
      clearClickWatchdog();
    }, POPUP_WATCHDOG_MS);
  }, [clearClickWatchdog]);

  useEffect(() => {
    const handleWindowBlur = () => {
      const host = document.getElementById(GOOGLE_BTN_HOST_ID);
      const activeEl = document.activeElement;
      const clickedGoogleIframe =
        Boolean(host && activeEl && host.contains(activeEl) && activeEl.tagName === 'IFRAME');

      if (clickedGoogleIframe && !hasPendingGoogleClickRef.current && !isLoadingRef.current) {
        // Detect cross-origin iframe click even when an extension suppresses GSI's click_listener.
        startPopupWatchdog();
        return;
      }

      if (hasPendingGoogleClickRef.current && !document.hasFocus()) {
        popupTookFocusRef.current = true;
        clearClickWatchdog();
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden' && hasPendingGoogleClickRef.current) {
        popupTookFocusRef.current = true;
        clearClickWatchdog();
      }
    };

    window.addEventListener('blur', handleWindowBlur);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('blur', handleWindowBlur);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      clearClickWatchdog();
    };
  }, [clearClickWatchdog, startPopupWatchdog]);

  const loginWithGoogleMutation = useCallback(
    async (idToken: string | undefined) => {
      clearClickWatchdog();
      setIsGoogleAuthenticating(true);
      setIsLoading(true);
      setError(null);
      try {
        const user = await loginWithGoogleUseCase.execute(idToken);
        login(user.token, user.username, user.playerId, user.role);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : t('auth.googleErrorFallback'));
      } finally {
        setIsGoogleAuthenticating(false);
        setIsLoading(false);
      }
    },
    [clearClickWatchdog, login, t]
  );

  // Process returning Google OIDC Direct Mode redirect callback (/login#id_token=...)
  useEffect(() => {
    if (redirectProcessedRef.current) return;

    const callbackResult = consumeGoogleRedirectCallback();
    if (callbackResult.status === 'none') return;

    redirectProcessedRef.current = true;

    if (callbackResult.status === 'error') {
      clearCachedGoogleRedirectCallback();
      if (callbackResult.code === 'cancelled') {
        setError(t('auth.googleCancelledError'));
      } else if (
        callbackResult.code === 'invalid_state' ||
        callbackResult.code === 'invalid_nonce'
      ) {
        setError(t('auth.googleRedirectSessionError'));
      } else {
        setError(callbackResult.detail || t('auth.googleErrorFallback'));
      }
      return;
    }

    if (callbackResult.pendingRedirect) {
      setPendingRedirect(callbackResult.pendingRedirect);
    }

    void loginWithGoogleMutation(callbackResult.idToken).finally(() => {
      clearCachedGoogleRedirectCallback();
    });
  }, [loginWithGoogleMutation, setPendingRedirect, t]);

  // Verify the embedded GSI button actually rendered a visible iframe (extensions can collapse/strip it)
  useEffect(() => {
    if (usePasswordLogin || gsiStatus !== 'ready') {
      setIsIframeBlocked(false);
      return;
    }

    const host = document.getElementById(GOOGLE_BTN_HOST_ID);
    if (!host) return;

    const evaluateIframe = () => {
      if (hasVisibleGoogleIframe(host)) {
        setIsIframeBlocked(false);
        return true;
      }
      return false;
    };

    if (evaluateIframe()) return;

    const observer = new MutationObserver(() => {
      evaluateIframe();
    });
    observer.observe(host, { childList: true, subtree: true, attributes: true });

    const timer = window.setTimeout(() => {
      if (!evaluateIframe()) {
        setIsIframeBlocked(true);
      }
    }, IFRAME_WATCHDOG_MS);

    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, [gsiStatus, mode, isVietnamese, usePasswordLogin]);

  const handleDirectGoogleSignIn = () => {
    setError(null);
    if (!clientId) {
      setError(t('auth.googleClientMissingError'));
      return;
    }

    try {
      setIsGoogleAuthenticating(true);
      startGoogleRedirectLogin(clientId, pendingRedirect);
    } catch (err: unknown) {
      setIsGoogleAuthenticating(false);
      setError(err instanceof Error ? err.message : t('auth.googleErrorFallback'));
    }
  };

  const handleRetryEmbeddedGoogle = () => {
    setError(null);
    setIsIframeBlocked(false);
    setIsPopupBlocked(false);
    clearClickWatchdog();
    retryGsiLoad();
  };

  const handleBrowseAsGuest = () => {
    setPendingRedirect(null);
    navigate('/profile/topup');
  };

  const handleNormalLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const user = await loginUseCase.execute(username, password);
      login(user.token, user.username, user.playerId, user.role);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t('auth.loginErrorFallback'));
    } finally {
      setIsLoading(false);
    }
  };

  const isGsiUnavailable = gsiStatus === 'blocked' || isIframeBlocked;
  const showBlockedGuidance = isGsiUnavailable || isPopupBlocked;

  return (
    <Center padding={4} minHeight="100dvh" width="100%" className="loginStage">
      <VStack className="loginBgLayer">
        {gameScenes.map((scene, idx) => (
          <img
            key={scene.id}
            src={scene.src}
            alt=""
            aria-hidden="true"
            className={
              idx === activeSceneIndex
                ? 'loginBgImage loginBgImageActive'
                : 'loginBgImage'
            }
          />
        ))}
      </VStack>
      <VStack className="loginBgScrim" />

      <VStack
        gap={3}
        width="100%"
        maxWidth={520}
        hAlign="center"
        className="loginForeground pageMotionWrap"
      >
        <Card variant="default" elevation="med" padding={5} width="100%" className="loginCard">
          <VStack gap={4} width="100%">
            {/* Top Utility Controls inside card for guaranteed contrast */}
            <HStack hAlign="end" vAlign="center" gap={2} width="100%">
              <IconButton
                variant="secondary"
                size="md"
                label={isVietnamese ? 'Switch to English' : 'Chuyển sang Tiếng Việt'}
                tooltip={isVietnamese ? 'Switch to English' : 'Chuyển sang Tiếng Việt'}
                icon={<Icon icon={Languages} size="sm" />}
                onClick={toggleLanguage}
              />
              <IconButton
                variant="secondary"
                size="md"
                label={mode === 'dark' ? t('common.switchToLight') : t('common.switchToDark')}
                tooltip={mode === 'dark' ? t('common.themeLight') : t('common.themeDark')}
                icon={<Icon icon={mode === 'dark' ? Sun : Moon} size="sm" />}
                onClick={toggleMode}
              />
            </HStack>

            {/* Brand Header inside card for crisp Light/Dark contrast */}
            <VStack gap={2} hAlign="center">
              <img src="/logo.png" alt="Pactkeeper Logo" className="brandLogoLogin" />
              <Heading level={1} justify="center" weight="bold">
                PACTKEEPER
              </Heading>
              <Text
                type="body"
                size="base"
                weight="medium"
                color="secondary"
                justify="center"
                display="block"
              >
                {t('common.tagline')}
              </Text>
            </VStack>

            <Divider />

            <VStack gap={4} width="100%">
              <Text type="body" size="lg" color="secondary" justify="center" display="block">
                {t('auth.signInSubtitle')}
              </Text>

              {!usePasswordLogin ? (
                <VStack gap={3} width="100%">
                  {isGoogleAuthenticating ? (
                    <Button
                      label={t('auth.googleAuthenticating')}
                      variant="primary"
                      size="lg"
                      width="100%"
                      isLoading
                      isDisabled
                    />
                  ) : (
                    <>
                      {!isGsiUnavailable && (
                        <Center width="100%" className="googleLoginSection">
                          <GoogleLogin
                            onSuccess={(credentialResponse) =>
                              loginWithGoogleMutation(credentialResponse.credential)
                            }
                            onError={() => {
                              clearClickWatchdog();
                              setError(t('auth.googleCancelledError'));
                            }}
                            ux_mode="popup"
                            use_fedcm_for_button={false}
                            use_fedcm_for_prompt={false}
                            click_listener={startPopupWatchdog}
                            size="large"
                            width={280}
                            theme={mode === 'dark' ? 'filled_black' : 'outline'}
                            text="signin_with"
                            shape="pill"
                            containerProps={{
                              id: GOOGLE_BTN_HOST_ID,
                              className: 'googleBtnContainer',
                              onPointerDownCapture: startPopupWatchdog,
                            }}
                          />
                        </Center>
                      )}

                      {gsiStatus === 'loading' && !showBlockedGuidance && (
                        <Text
                          type="supporting"
                          size="sm"
                          color="secondary"
                          justify="center"
                          display="block"
                        >
                          {t('auth.googleLoadingButton')}
                        </Text>
                      )}

                      {showBlockedGuidance ? (
                        <VStack gap={3} width="100%">
                          <Banner
                            status="warning"
                            title={t('auth.googleBlockedTitle')}
                            description={t('auth.googleBlockedDesc')}
                            icon={<Icon icon={ShieldAlert} size="sm" />}
                          />
                          <Button
                            label={t('auth.googleDirectSignIn')}
                            variant="primary"
                            size="lg"
                            width="100%"
                            icon={<Icon icon={ExternalLink} size="sm" />}
                            onClick={handleDirectGoogleSignIn}
                          />
                          <Button
                            label={t('auth.googleRetryEmbedded')}
                            variant="ghost"
                            size="sm"
                            width="100%"
                            icon={<Icon icon={RefreshCw} size="xsm" />}
                            onClick={handleRetryEmbeddedGoogle}
                          />
                        </VStack>
                      ) : (
                        <Center width="100%">
                          <Button
                            label={t('auth.googleNotClickableAction')}
                            variant="ghost"
                            size="sm"
                            icon={<Icon icon={ExternalLink} size="xsm" />}
                            onClick={handleDirectGoogleSignIn}
                          />
                        </Center>
                      )}
                    </>
                  )}

                  <HStack gap={3} vAlign="center" width="100%">
                    <Divider />
                    <Text type="supporting" size="sm" weight="semibold" color="secondary">
                      {t('auth.orDivider')}
                    </Text>
                    <Divider />
                  </HStack>

                  <Button
                    label={t('auth.useGameAccount')}
                    variant="secondary"
                    size="lg"
                    width="100%"
                    icon={<Icon icon={LogIn} size="sm" />}
                    onClick={() => {
                      setUsePasswordLogin(true);
                      setError(null);
                    }}
                  />
                </VStack>
              ) : (
                <form onSubmit={handleNormalLogin}>
                  <VStack gap={4} width="100%">
                    <TextInput
                      label={t('auth.usernameLabel')}
                      placeholder={t('auth.usernamePlaceholder')}
                      value={username}
                      onChange={setUsername}
                      startIcon={User}
                      autoComplete="username"
                      width="100%"
                      isRequired
                    />

                    <TextInput
                      label={t('auth.passwordLabel')}
                      type="password"
                      placeholder={t('auth.passwordPlaceholder')}
                      value={password}
                      onChange={setPassword}
                      startIcon={KeyRound}
                      autoComplete="current-password"
                      width="100%"
                      isRequired
                    />

                    <Button
                      type="submit"
                      label={t('auth.submitGameAccount')}
                      variant="primary"
                      size="lg"
                      width="100%"
                      isLoading={isLoading}
                    />

                    <Button
                      label={t('auth.useGoogleInstead')}
                      variant="ghost"
                      size="md"
                      width="100%"
                      onClick={() => {
                        setUsePasswordLogin(false);
                        setError(null);
                      }}
                    />
                  </VStack>
                </form>
              )}

              {error && (
                <Banner
                  status="error"
                  title={t('auth.signInFailedTitle')}
                  description={error}
                  role="alert"
                />
              )}

              <Divider />

              <VStack gap={2} width="100%">
                <HStack gap={2} vAlign="center">
                  <Icon icon={CheckCircle2} size="sm" color="accent" />
                  <Text type="body" size="base" color="secondary">
                    {t('trust.instantDelivery')}
                  </Text>
                </HStack>
                <HStack gap={2} vAlign="center">
                  <Icon icon={CheckCircle2} size="sm" color="accent" />
                  <Text type="body" size="base" color="secondary">
                    {t('trust.securePayment')}
                  </Text>
                </HStack>
                <Text type="supporting" size="sm" color="secondary" display="block">
                  {t('legal.loginPrivacyNote')}
                </Text>
                <HStack gap={1.5} vAlign="center" wrap="wrap">
                  <Button
                    variant="ghost"
                    size="sm"
                    label={t('legal.privacy')}
                    onClick={() => openLegal('privacy')}
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    label={t('legal.terms')}
                    onClick={() => openLegal('terms')}
                  />
                </HStack>
              </VStack>
            </VStack>

            <Divider />

            <Button
              label={t('auth.browseAsGuest')}
              variant="ghost"
              size="lg"
              width="100%"
              icon={<Icon icon={ArrowLeft} size="sm" />}
              onClick={handleBrowseAsGuest}
            />
          </VStack>
        </Card>

        {/* Interactive Scene Switcher Pills */}
        <HStack gap={2} wrap="wrap" hAlign="center">
          {gameScenes.map((scene, idx) => {
            const isActive = idx === activeSceneIndex;
            return (
              <Button
                key={scene.id}
                variant={isActive ? 'secondary' : 'ghost'}
                size="sm"
                label={`${scene.num} · ${scene.title}`}
                className="scenePillBtn"
                onClick={() => setActiveSceneIndex(idx)}
              />
            );
          })}
        </HStack>
      </VStack>
    </Center>
  );
};
