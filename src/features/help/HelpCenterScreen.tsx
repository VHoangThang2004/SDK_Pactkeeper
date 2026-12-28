import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Badge } from '@astryxdesign/core/Badge';
import { Card } from '@astryxdesign/core/Card';
import { Heading } from '@astryxdesign/core/Heading';
import { VStack } from '@astryxdesign/core/Layout';
import { Tab, TabList } from '@astryxdesign/core/TabList';
import { Text } from '@astryxdesign/core/Text';
import type { SelfServiceActionId } from '../../data/helpCenterData';
import { useTranslation } from '../../core/i18n';
import { useAuthStore } from '../../store/authStore';
import { usePortalDataStore, type SupportTicketDto } from '../../store/portalDataStore';
import { supportHubService } from '../support/services/SupportHubService';
import { SelfServiceGrid } from './components/SelfServiceGrid';
import { SelfServiceActionModal } from './components/SelfServiceActionModal';
import { MyRequestsPanel } from './components/TicketProgressModal';

type HelpTab = 'actions' | 'requests';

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
  const { t } = useTranslation();
  const { isLoggedIn, openAuthPrompt, setPendingRedirect } = useAuthStore();
  const {
    profileLoaded,
    historyLoaded,
    ticketsOverview,
    ticketsLoaded,
    fetchProfile,
    fetchHistory,
    fetchTickets,
    upsertTicket,
  } = usePortalDataStore();

  const [activeTab, setActiveTab] = useState<HelpTab>('actions');
  const [activeAction, setActiveAction] = useState<SelfServiceActionId | null>(null);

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

  // Real-time SignalR sync + resilient polling fallback for Support Tickets
  useEffect(() => {
    if (!isLoggedIn) return;
    let active = true;

    void supportHubService.connect();

    const unsubTicket = supportHubService.onEvent('TicketUpdated', (ticket: SupportTicketDto) => {
      if (active && ticket?.id) {
        upsertTicket(ticket);
      }
    });

    const unsubRecon = supportHubService.onReconnected(() => {
      if (active) void fetchTickets();
    });

    const interval = setInterval(() => {
      if (active && document.visibilityState === 'visible') {
        void fetchTickets();
      }
    }, 3000);

    const handleFocus = () => {
      if (active && document.visibilityState === 'visible') {
        void fetchTickets();
      }
    };

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleFocus);

    return () => {
      active = false;
      unsubTicket();
      unsubRecon();
      clearInterval(interval);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleFocus);
    };
  }, [isLoggedIn, upsertTicket, fetchTickets]);

  // Support Unity & external deep-links: ?action=report-bug|report-player|order-sync|account
  useEffect(() => {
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

  const handleDirectSignIn = useCallback(() => {
    setPendingRedirect({ path: '/profile/help' });
    navigate('/login');
  }, [navigate, setPendingRedirect]);

  const handleOpenRequestsTab = useCallback(() => {
    setActiveTab('requests');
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

  return (
    <VStack gap={5} width="100%">
      <Card padding={5} elevation="low" width="100%">
        <VStack gap={5} width="100%">
          <TabList
            value={activeTab}
            onChange={(val) => setActiveTab(val as HelpTab)}
            hasDivider
          >
            <Tab value="actions" label={t('helpCenter.selfServiceTitle')} />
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

          {activeTab === 'actions' ? (
            <SelfServiceGrid
              isLoggedIn={isLoggedIn}
              onSelectAction={handleSelectSelfService}
            />
          ) : (
            <VStack gap={4} width="100%">
              <VStack gap={1}>
                <Heading level={2} weight="bold">
                  {t('helpCenter.ticketsModalTitle')}
                </Heading>
                <Text type="supporting" size="base" color="secondary" display="block">
                  {t('helpCenter.ticketsModalSubtitle')}
                </Text>
              </VStack>

              <MyRequestsPanel
                isLoggedIn={isLoggedIn}
                onSignIn={handleDirectSignIn}
                onFollowUpChat={handleFollowUpTicketChat}
              />
            </VStack>
          )}
        </VStack>
      </Card>

      <SelfServiceActionModal
        activeAction={activeAction}
        onClose={() => setActiveAction(null)}
        onNavigateSupport={(prefill) => handleContactSupport(prefill)}
        onOpenTickets={handleOpenRequestsTab}
      />
    </VStack>
  );
};
