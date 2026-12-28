import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Download,
  FileText,
  Headphones,
  Search,
  X,
} from 'lucide-react';
import { Badge } from '@astryxdesign/core/Badge';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Divider } from '@astryxdesign/core/Divider';
import { Heading } from '@astryxdesign/core/Heading';
import { Icon } from '@astryxdesign/core/Icon';
import { IconButton } from '@astryxdesign/core/IconButton';
import { HStack, VStack } from '@astryxdesign/core/Layout';
import { StatusDot } from '@astryxdesign/core/StatusDot';
import { Tab, TabList } from '@astryxdesign/core/TabList';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { Token } from '@astryxdesign/core/Token';
import { useToast } from '@astryxdesign/core/Toast';
import {
  HELP_ARTICLES,
  type HelpArticle,
  type HelpArticleCta,
  type HelpCategoryId,
  type SelfServiceActionId,
} from '../../data/helpCenterData';
import type { LegalDocId } from '../../data/legalPolicies';
import { useTranslation } from '../../core/i18n';
import { useAuthStore } from '../../store/authStore';
import { useLegalModalStore } from '../../store/legalModalStore';
import { usePortalDataStore, type SupportTicketDto } from '../../store/portalDataStore';
import { supportHubService } from '../support/services/SupportHubService';
import { SelfServiceGrid } from './components/SelfServiceGrid';
import { HelpCategoryGrid } from './components/HelpCategoryGrid';
import { HelpArticleModal } from './components/HelpArticleModal';
import { SelfServiceActionModal } from './components/SelfServiceActionModal';
import { MyRequestsPanel } from './components/TicketProgressModal';

const VALID_CATEGORIES = new Set<HelpCategoryId>([
  'featured',
  'account',
  'billing',
  'gameplay',
]);

type MainHelpTab = 'faq' | 'requests';

function resolveActionParam(raw: string | null): SelfServiceActionId | null {
  switch (raw) {
    case 'feedback':
    case 'report-bug':
    case 'bug':
      return 'feedback';
    case 'report-player':
    case 'appeal':
      return 'report-player';
    case 'order-sync':
    case 'order':
      return 'order-sync';
    case 'account':
      return 'account';
    default:
      return null;
  }
}

export const HelpCenterScreen: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { t, language } = useTranslation();
  const showToast = useToast();
  const { isLoggedIn, openAuthPrompt, setPendingRedirect } = useAuthStore();
  const openLegal = useLegalModalStore((s) => s.openLegal);
  const {
    profileLoaded,
    historyLoaded,
    systemConfig,
    systemConfigLoaded,
    gameVersion,
    gameVersionLoaded,
    ticketsOverview,
    ticketsLoaded,
    fetchProfile,
    fetchHistory,
    fetchSystemConfig,
    fetchGameVersion,
    fetchTickets,
    upsertTicket,
  } = usePortalDataStore();

  const [mainTab, setMainTab] = useState<MainHelpTab>('faq');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<HelpCategoryId | 'all'>('all');
  const [activeArticle, setActiveArticle] = useState<HelpArticle | null>(null);
  const [activeAction, setActiveAction] = useState<SelfServiceActionId | null>(null);
  const [statusExpanded, setStatusExpanded] = useState(false);

  // Fetch public system status & latest PC build info
  useEffect(() => {
    if (!systemConfigLoaded) fetchSystemConfig();
    if (!gameVersionLoaded) fetchGameVersion();
  }, [systemConfigLoaded, gameVersionLoaded, fetchSystemConfig, fetchGameVersion]);

  // Fetch player data when logged in
  useEffect(() => {
    if (!isLoggedIn) return;
    if (!profileLoaded) fetchProfile();
    if (!historyLoaded) fetchHistory();
    if (!ticketsLoaded) fetchTickets();
  }, [
    isLoggedIn,
    profileLoaded,
    historyLoaded,
    ticketsLoaded,
    fetchProfile,
    fetchHistory,
    fetchTickets,
  ]);

  // Real-time SignalR sync for Support Ticket status changes & GM replies
  useEffect(() => {
    if (!isLoggedIn) return;
    const unsubTicket = supportHubService.onEvent('TicketUpdated', (ticket: SupportTicketDto) => {
      if (ticket?.id) {
        upsertTicket(ticket);
      }
    });
    return () => {
      unsubTicket();
    };
  }, [isLoggedIn, upsertTicket]);

  // Support Unity & external deep-links: ?action=report-bug|report-player|order-sync|account, ?article=..., ?category=...
  useEffect(() => {
    const catParam = searchParams.get('category') as HelpCategoryId | null;
    if (catParam && VALID_CATEGORIES.has(catParam)) {
      setSelectedCategory(catParam);
      setMainTab('faq');
    }

    const articleParam = searchParams.get('article');
    if (articleParam) {
      const found = HELP_ARTICLES.find((a) => a.id === articleParam);
      if (found) setActiveArticle(found);
    }

    const actionParam = resolveActionParam(searchParams.get('action'));
    if (actionParam) {
      if (isLoggedIn) {
        setActiveAction(actionParam);
      } else {
        openAuthPrompt({
          title: t('helpCenter.authRequiredTitle'),
          message: t('helpCenter.authRequiredDesc'),
          redirectTo: { path: `/profile/help?action=${actionParam}` },
        });
      }
      const next = new URLSearchParams(searchParams);
      next.delete('action');
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams, isLoggedIn, openAuthPrompt, t]);

  const serviceFlags = useMemo(() => {
    const maintenance = Boolean(systemConfig?.maintenanceMode);
    const items = [
      {
        key: 'topup',
        label: t('helpCenter.serviceTopUp'),
        enabled: !maintenance && (systemConfig?.enableTopUpStore ?? true),
      },
      {
        key: 'ranked',
        label: t('helpCenter.serviceRanked'),
        enabled: !maintenance && (systemConfig?.enableRankedQueue ?? true),
      },
      {
        key: 'gacha',
        label: t('helpCenter.serviceGacha'),
        enabled: !maintenance && (systemConfig?.enableGachaSummons ?? true),
      },
      {
        key: 'friendly',
        label: t('helpCenter.serviceFriendly'),
        enabled: !maintenance && (systemConfig?.enableFriendlyMatches ?? true),
      },
    ];
    return { maintenance, items };
  }, [systemConfig, t]);

  const openRequestsCount = useMemo(() => {
    if (!isLoggedIn) return 0;
    return (ticketsOverview?.activeCount ?? 0) + (ticketsOverview?.waitingRatingCount ?? 0);
  }, [isLoggedIn, ticketsOverview]);

  const handleSelectSelfService = useCallback(
    (action: SelfServiceActionId) => {
      if (!isLoggedIn) {
        openAuthPrompt({
          title: t('helpCenter.authRequiredTitle'),
          message: t('helpCenter.authRequiredDesc'),
          redirectTo: { path: `/profile/help?action=${action}` },
        });
        return;
      }
      setActiveAction(action);
    },
    [isLoggedIn, openAuthPrompt, t]
  );

  const handleNavigateRoute = useCallback(
    (path: string, requiresAuth = false) => {
      if (requiresAuth && !isLoggedIn) {
        openAuthPrompt({
          title: t('nav.authRequiredTitle'),
          message: t('nav.signInToUnlock'),
          redirectTo: { path },
        });
        return;
      }
      navigate(path);
    },
    [isLoggedIn, navigate, openAuthPrompt, t]
  );

  const handleContactSupport = useCallback(
    (prefill?: { prefillOrderCode?: string; prefillText?: string }) => {
      if (!isLoggedIn) {
        openAuthPrompt({
          title: t('nav.counselAuthTitle'),
          message: t('nav.counselAuthDesc'),
          redirectTo: { path: '/profile/support', state: prefill },
        });
        return;
      }
      navigate('/profile/support', { state: prefill });
    },
    [isLoggedIn, navigate, openAuthPrompt, t]
  );

  const handleExecuteArticleCta = useCallback(
    (cta: HelpArticleCta) => {
      setActiveArticle(null);
      if (cta.kind === 'self-service') {
        const mapped = resolveActionParam(cta.target);
        if (mapped) handleSelectSelfService(mapped);
        return;
      }
      if (cta.kind === 'legal') {
        openLegal(cta.target as LegalDocId);
        return;
      }
      if (cta.kind === 'counsel') {
        handleContactSupport({
          prefillText: cta.prefill ? cta.prefill[language] : undefined,
        });
        return;
      }
      handleNavigateRoute(cta.target, cta.target !== '/profile/topup');
    },
    [handleContactSupport, handleNavigateRoute, handleSelectSelfService, language, openLegal]
  );

  const handleAskGmAboutArticle = useCallback(
    (article: HelpArticle) => {
      setActiveArticle(null);
      const prefix =
        language === 'vi'
          ? `[TRỢ GIÚP: ${article.title.vi}] Mình cần hỗ trợ thêm về vấn đề này: `
          : `[HELP: ${article.title.en}] I need further assistance with this topic: `;
      handleContactSupport({ prefillText: prefix });
    },
    [handleContactSupport, language]
  );

  const handleDirectSignIn = useCallback(() => {
    setPendingRedirect({ path: '/profile/help' });
    navigate('/login');
  }, [navigate, setPendingRedirect]);

  const handleOpenRequestsTab = useCallback(() => {
    setMainTab('requests');
    if (isLoggedIn) {
      void fetchTickets();
    }
  }, [isLoggedIn, fetchTickets]);

  const handleFollowUpTicketChat = useCallback(
    (ticket: SupportTicketDto) => {
      const prefix = `[TICKET-${ticket.ticketCode}] `;
      handleContactSupport({ prefillText: prefix });
    },
    [handleContactSupport]
  );

  const handleDownloadClient = useCallback(() => {
    if (gameVersion?.downloadUrl) {
      window.open(gameVersion.downloadUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    showToast({
      body: t('helpCenter.ecoDownloadUnavailable'),
      type: 'info',
    });
  }, [gameVersion, showToast, t]);

  const handleHeroSearchChange = useCallback((value: string) => {
    setSearchQuery(value);
    if (value.trim().length > 0) {
      setMainTab('faq');
    }
  }, []);

  return (
    <VStack gap={5} width="100%">
      {/* 1. Hero Search + Compact Server Status Strip */}
      <Card padding={5} elevation="low" width="100%">
        <VStack gap={3} width="100%">
          <HStack gap={2} vAlign="center" width="100%">
            <TextInput
              type="search"
              label={t('helpCenter.searchLabel')}
              isLabelHidden
              placeholder={t('helpCenter.searchPlaceholder')}
              value={searchQuery}
              onChange={handleHeroSearchChange}
              startIcon={Search}
              enterKeyHint="search"
              width="100%"
            />
            {searchQuery.trim().length > 0 && (
              <IconButton
                variant="ghost"
                size="sm"
                label={t('helpCenter.clearSearch')}
                icon={<Icon icon={X} size="sm" />}
                onClick={() => setSearchQuery('')}
              />
            )}
          </HStack>

          <HStack hAlign="between" vAlign="center" wrap="wrap" gap={2} width="100%">
            <HStack gap={2} vAlign="center" wrap="wrap">
              <Icon icon={Activity} size="xsm" color="accent" />
              <Token
                label={
                  serviceFlags.maintenance
                    ? t('helpCenter.serverStatusIssues')
                    : t('helpCenter.serverStatusAllGood')
                }
                size="sm"
                color={serviceFlags.maintenance ? 'orange' : 'green'}
              />
              {gameVersion?.latestVersion && (
                <Text type="supporting" size="sm" color="secondary">
                  {t('helpCenter.clientVersionLabel', { version: gameVersion.latestVersion })}
                </Text>
              )}
            </HStack>

            <Button
              variant="ghost"
              size="sm"
              label={t('helpCenter.serverStatusToggle')}
              endContent={
                <Icon icon={statusExpanded ? ChevronUp : ChevronDown} size="xsm" />
              }
              onClick={() => setStatusExpanded((v) => !v)}
            />
          </HStack>

          {serviceFlags.maintenance && (
            <Banner
              status="warning"
              icon={<Icon icon={AlertTriangle} size="sm" />}
              title={systemConfig?.maintenanceTitle || t('helpCenter.serverMaintenanceTitle')}
              description={systemConfig?.maintenanceMessage || undefined}
            />
          )}

          {statusExpanded && (
            <>
              <Divider />
              <HStack gap={4} wrap="wrap" width="100%">
                {serviceFlags.items.map((svc) => (
                  <HStack key={svc.key} gap={1.5} vAlign="center">
                    <StatusDot
                      variant={svc.enabled ? 'success' : 'warning'}
                      label={
                        svc.enabled
                          ? t('helpCenter.serverStatusOnline')
                          : t('helpCenter.serverStatusPaused')
                      }
                    />
                    <Text type="supporting" size="sm" color="secondary">
                      {svc.label}:
                    </Text>
                    <Text type="supporting" size="sm" color="primary" weight="medium">
                      {svc.enabled
                        ? t('helpCenter.serverStatusOnline')
                        : t('helpCenter.serverStatusPaused')}
                    </Text>
                  </HStack>
                ))}
              </HStack>
            </>
          )}
        </VStack>
      </Card>

      {/* 2. Quick Actions ("How can we help you?") */}
      <SelfServiceGrid
        isLoggedIn={isLoggedIn}
        onSelectAction={handleSelectSelfService}
      />

      {/* 3. Main Content Tabs: FAQ Guides | My Requests */}
      <Card padding={5} elevation="low" width="100%">
        <VStack gap={4} width="100%">
          <TabList
            value={mainTab}
            onChange={(val) => setMainTab(val as MainHelpTab)}
            hasDivider
          >
            <Tab value="faq" label={t('helpCenter.tabFaq')} />
            <Tab
              value="requests"
              label={t('helpCenter.tabMyRequests')}
              endContent={
                openRequestsCount > 0 ? (
                  <Badge label={openRequestsCount} variant="warning" />
                ) : undefined
              }
            />
          </TabList>

          {mainTab === 'faq' ? (
            <HelpCategoryGrid
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              onOpenArticle={setActiveArticle}
              onContactSupport={() => handleContactSupport()}
            />
          ) : (
            <MyRequestsPanel
              isLoggedIn={isLoggedIn}
              onSignIn={handleDirectSignIn}
              onFollowUpChat={handleFollowUpTicketChat}
            />
          )}
        </VStack>
      </Card>

      {/* 4. Clean Bottom Support Bar */}
      <Card padding={5} elevation="low" width="100%">
        <HStack hAlign="between" vAlign="center" wrap="wrap" gap={4} width="100%">
          <VStack gap={1}>
            <Heading level={3} weight="bold">
              {t('helpCenter.bottomNeedHelpTitle')}
            </Heading>
            <Text type="supporting" size="sm" color="secondary" display="block">
              {t('helpCenter.bottomNeedHelpDesc')}
            </Text>
          </VStack>

          <HStack gap={2} vAlign="center" wrap="wrap">
            <Button
              variant="secondary"
              size="sm"
              icon={<Icon icon={Download} size="xsm" />}
              label={t('helpCenter.bottomDownloadBtn')}
              onClick={handleDownloadClient}
            />
            <Button
              variant="secondary"
              size="sm"
              icon={<Icon icon={FileText} size="xsm" />}
              label={t('helpCenter.bottomPoliciesBtn')}
              onClick={() => openLegal('terms')}
            />
            <Button
              variant="primary"
              size="md"
              icon={<Icon icon={Headphones} size="sm" />}
              label={t('helpCenter.contactCta')}
              onClick={() => handleContactSupport()}
            />
          </HStack>
        </HStack>
      </Card>

      <HelpArticleModal
        article={activeArticle}
        onClose={() => setActiveArticle(null)}
        onExecuteCta={handleExecuteArticleCta}
        onAskGmAboutArticle={handleAskGmAboutArticle}
      />

      <SelfServiceActionModal
        activeAction={activeAction}
        onClose={() => setActiveAction(null)}
        onNavigateSupport={(prefill) => handleContactSupport(prefill)}
        onOpenTickets={handleOpenRequestsTab}
      />
    </VStack>
  );
};
