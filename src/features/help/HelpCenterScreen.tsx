import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Grid } from '@astryxdesign/core/Grid';
import { VStack } from '@astryxdesign/core/Layout';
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
import { HelpSidebarRail } from './components/HelpSidebarRail';
import {
  TicketProgressModal,
  type TicketModalFilter,
} from './components/TicketProgressModal';

const VALID_CATEGORIES = new Set<HelpCategoryId>([
  'featured',
  'account',
  'billing',
  'gameplay',
]);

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
  const { isLoggedIn, openAuthPrompt, setPendingRedirect } = useAuthStore();
  const openLegal = useLegalModalStore((s) => s.openLegal);
  const {
    profileLoaded,
    historyLoaded,
    notificationsLoaded,
    systemConfigLoaded,
    gameVersionLoaded,
    ticketsLoaded,
    fetchProfile,
    fetchHistory,
    fetchNotifications,
    fetchSystemConfig,
    fetchGameVersion,
    fetchTickets,
    upsertTicket,
  } = usePortalDataStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<HelpCategoryId | 'all'>('all');
  const [activeArticle, setActiveArticle] = useState<HelpArticle | null>(null);
  const [activeAction, setActiveAction] = useState<SelfServiceActionId | null>(null);
  const [ticketModalOpen, setTicketModalOpen] = useState(false);
  const [ticketModalFilter, setTicketModalFilter] = useState<TicketModalFilter>('ALL');

  // Fetch public system status & latest PC build info
  useEffect(() => {
    if (!systemConfigLoaded) {
      fetchSystemConfig();
    }
    if (!gameVersionLoaded) {
      fetchGameVersion();
    }
  }, [systemConfigLoaded, gameVersionLoaded, fetchSystemConfig, fetchGameVersion]);

  // Fetch player progress metrics when logged in
  useEffect(() => {
    if (!isLoggedIn) return;
    if (!profileLoaded) fetchProfile();
    if (!historyLoaded) fetchHistory();
    if (!notificationsLoaded) fetchNotifications();
    if (!ticketsLoaded) fetchTickets();
  }, [
    isLoggedIn,
    profileLoaded,
    historyLoaded,
    notificationsLoaded,
    ticketsLoaded,
    fetchProfile,
    fetchHistory,
    fetchNotifications,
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

  const handleOpenTickets = useCallback(
    (filter: TicketModalFilter = 'ALL') => {
      if (!isLoggedIn) {
        openAuthPrompt({
          title: t('helpCenter.authRequiredTitle'),
          message: t('helpCenter.authRequiredDesc'),
          redirectTo: { path: '/profile/help' },
        });
        return;
      }
      setTicketModalFilter(filter);
      setTicketModalOpen(true);
    },
    [isLoggedIn, openAuthPrompt, t]
  );

  const handleFollowUpTicketChat = useCallback(
    (ticket: SupportTicketDto) => {
      const prefix = `[TICKET-${ticket.ticketCode}] `;
      handleContactSupport({ prefillText: prefix });
    },
    [handleContactSupport]
  );

  return (
    <VStack gap={5} width="100%">
      <Grid gap={5} className="helpCenterGrid" width="100%">
        {/* Main Column (2fr): Self-Service Tools + Knowledge Base */}
        <VStack gap={5} width="100%">
          <SelfServiceGrid
            isLoggedIn={isLoggedIn}
            onSelectAction={handleSelectSelfService}
          />

          <HelpCategoryGrid
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            onOpenArticle={setActiveArticle}
            onContactSupport={() => handleContactSupport()}
          />
        </VStack>

        {/* Right Sidebar Rail (1fr): Identity + Progress/Server Status + Contact + Portal Links */}
        <HelpSidebarRail
          onSignIn={handleDirectSignIn}
          onNavigateRoute={handleNavigateRoute}
          onContactSupport={() => handleContactSupport()}
          onOpenTickets={handleOpenTickets}
        />
      </Grid>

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
        onOpenTickets={() => handleOpenTickets('ALL')}
      />

      <TicketProgressModal
        isOpen={ticketModalOpen}
        initialFilter={ticketModalFilter}
        onClose={() => setTicketModalOpen(false)}
        onFollowUpChat={handleFollowUpTicketChat}
      />
    </VStack>
  );
};
