import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Inbox,
  MessageSquare,
  Paperclip,
  RefreshCw,
  Star,
  Ticket,
} from 'lucide-react';
import { Badge } from '@astryxdesign/core/Badge';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog';
import { Divider } from '@astryxdesign/core/Divider';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Icon } from '@astryxdesign/core/Icon';
import {
  HStack,
  Layout,
  LayoutContent,
  LayoutFooter,
  VStack,
} from '@astryxdesign/core/Layout';
import { Lightbox } from '@astryxdesign/core/Lightbox';
import { Tab, TabList } from '@astryxdesign/core/TabList';
import { Text } from '@astryxdesign/core/Text';
import { TextArea } from '@astryxdesign/core/TextArea';
import { Token, type TokenColor } from '@astryxdesign/core/Token';
import { useToast } from '@astryxdesign/core/Toast';
import { apiClient } from '../../../core/network/apiClient';
import { useTranslation } from '../../../core/i18n';
import { usePortalDataStore, type SupportTicketDto } from '../../../store/portalDataStore';
import { resolveSupportAttachmentUrl } from '../../support/supportMedia';

export type TicketModalFilter = 'ALL' | 'ACTIVE' | 'WAITING_RATING' | 'RESOLVED';

interface TicketProgressModalProps {
  isOpen: boolean;
  initialFilter: TicketModalFilter;
  onClose: () => void;
  onFollowUpChat: (ticket: SupportTicketDto) => void;
}

export const TicketProgressModal: React.FC<TicketProgressModalProps> = ({
  isOpen,
  initialFilter,
  onClose,
  onFollowUpChat,
}) => {
  const { t, language } = useTranslation();
  const showToast = useToast();
  const { ticketsOverview, fetchTickets, upsertTicket } = usePortalDataStore();

  const [activeTab, setActiveTab] = useState<TicketModalFilter>(initialFilter);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [ratingMap, setRatingMap] = useState<Record<string, number>>({});
  const [commentMap, setCommentMap] = useState<Record<string, string>>({});
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialFilter);
      void fetchTickets();
    }
  }, [isOpen, initialFilter, fetchTickets]);

  const tickets = useMemo(
    () => ticketsOverview?.tickets ?? [],
    [ticketsOverview]
  );

  const counts = useMemo(() => {
    const active = tickets.filter((tk) => tk.status === 'OPEN' || tk.status === 'IN_PROGRESS').length;
    const waiting = tickets.filter((tk) => tk.status === 'WAITING_RATING').length;
    const resolved = tickets.filter((tk) => tk.status === 'RESOLVED').length;
    return { all: tickets.length, active, waiting, resolved };
  }, [tickets]);

  const filteredTickets = useMemo(() => {
    return tickets.filter((tk) => {
      if (activeTab === 'ALL') return true;
      if (activeTab === 'ACTIVE') return tk.status === 'OPEN' || tk.status === 'IN_PROGRESS';
      if (activeTab === 'WAITING_RATING') return tk.status === 'WAITING_RATING';
      return tk.status === 'RESOLVED';
    });
  }, [tickets, activeTab]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await fetchTickets();
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleRateTicket = async (ticket: SupportTicketDto) => {
    const stars = ratingMap[ticket.id] ?? 5;
    if (stars < 1 || stars > 5 || submittingId) return;

    setSubmittingId(ticket.id);
    try {
      const res = await apiClient.post<SupportTicketDto>(
        `/api/support/tickets/${ticket.id}/rate`,
        {
          rating: stars,
          comment: (commentMap[ticket.id] || '').trim(),
        }
      );
      if (res.data) {
        upsertTicket(res.data);
        showToast({
          body: t('helpCenter.ticketsRateSuccess', {
            rating: stars,
            code: ticket.ticketCode,
          }),
          type: 'info',
        });
      }
    } catch {
      showToast({
        body: t('helpCenter.ticketsRateFailed'),
        type: 'error',
      });
    } finally {
      setSubmittingId(null);
    }
  };

  const getStatusToken = (status: string): { label: string; color: TokenColor } => {
    switch (status) {
      case 'OPEN':
        return { label: t('helpCenter.ticketsStatusOpen'), color: 'yellow' };
      case 'IN_PROGRESS':
        return { label: t('helpCenter.ticketsStatusInProgress'), color: 'blue' };
      case 'WAITING_RATING':
        return { label: t('helpCenter.ticketsStatusWaitingRating'), color: 'orange' };
      case 'RESOLVED':
        return { label: t('helpCenter.ticketsStatusResolved'), color: 'green' };
      default:
        return { label: status, color: 'gray' };
    }
  };

  const getCategoryLabel = (category: string): string => {
    switch (category) {
      case 'BUG':
        return t('helpCenter.ticketsCatBug');
      case 'REPORT_PLAYER':
        return t('helpCenter.ticketsCatReportPlayer');
      case 'ACCOUNT_APPEAL':
        return t('helpCenter.ticketsCatAppeal');
      case 'PAYMENT':
        return t('helpCenter.ticketsCatPayment');
      default:
        return t('helpCenter.ticketsCatFeedback');
    }
  };

  const formatTime = (iso?: string | null): string => {
    if (!iso) return '';
    try {
      return new Date(iso).toLocaleString(language === 'vi' ? 'vi-VN' : 'en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <Dialog
        isOpen={isOpen}
        onOpenChange={(open) => {
          if (!open) onClose();
        }}
        width={760}
        purpose="info"
      >
        <Layout
          height="fill"
          defaultHasDividers={false}
          header={
            <VStack gap={0} width="100%">
              <DialogHeader
                title={t('helpCenter.ticketsModalTitle')}
                subtitle={t('helpCenter.ticketsModalSubtitle')}
                startContent={<Icon icon={Ticket} color="accent" size="md" />}
                onOpenChange={(open) => {
                  if (!open) onClose();
                }}
                hasDivider={false}
              />
              <VStack paddingInline={5} paddingBlockEnd={1} width="100%">
                <TabList
                  value={activeTab}
                  onChange={(val) => setActiveTab(val as TicketModalFilter)}
                  hasDivider
                >
                  <Tab
                    value="ALL"
                    label={t('helpCenter.ticketsTabAll')}
                    endContent={<Badge label={counts.all} />}
                  />
                  <Tab
                    value="ACTIVE"
                    label={t('helpCenter.ticketsTabActive')}
                    endContent={
                      counts.active > 0 ? <Badge label={counts.active} variant="warning" /> : undefined
                    }
                  />
                  <Tab
                    value="WAITING_RATING"
                    label={t('helpCenter.ticketsTabWaitingRating')}
                    endContent={
                      counts.waiting > 0 ? <Badge label={counts.waiting} variant="error" /> : undefined
                    }
                  />
                  <Tab
                    value="RESOLVED"
                    label={t('helpCenter.ticketsTabResolved')}
                    endContent={counts.resolved > 0 ? <Badge label={counts.resolved} /> : undefined}
                  />
                </TabList>
              </VStack>
            </VStack>
          }
          footer={
            <LayoutFooter>
              <HStack
                hAlign="between"
                vAlign="center"
                paddingInline={5}
                paddingBlock={3}
                width="100%"
              >
                <Button
                  variant="secondary"
                  size="sm"
                  icon={<Icon icon={RefreshCw} size="xsm" />}
                  label={t('common.refresh')}
                  isLoading={isRefreshing}
                  onClick={handleRefresh}
                />
                <Button variant="ghost" size="sm" label={t('common.close')} onClick={onClose} />
              </HStack>
            </LayoutFooter>
          }
        >
          <LayoutContent padding={5}>
            {filteredTickets.length === 0 ? (
              <EmptyState
                icon={<Icon icon={Inbox} size="lg" color="secondary" />}
                title={t('helpCenter.ticketsEmptyTitle')}
                description={t('helpCenter.ticketsEmptyDesc')}
              />
            ) : (
              <VStack gap={4} width="100%">
                {filteredTickets.map((ticket) => {
                  const statusToken = getStatusToken(ticket.status);
                  const resolvedImg = resolveSupportAttachmentUrl(ticket.attachmentUrl);
                  const currentStars = ratingMap[ticket.id] ?? 5;
                  const canRate = ticket.status === 'WAITING_RATING';

                  return (
                    <Card key={ticket.id} variant="muted" padding={4} width="100%">
                      <VStack gap={3} width="100%">
                        <HStack hAlign="between" vAlign="start" wrap="wrap" gap={2} width="100%">
                          <VStack gap={1}>
                            <HStack gap={2} vAlign="center" wrap="wrap">
                              <Text weight="bold" size="sm" color="accent" hasTabularNumbers>
                                {ticket.ticketCode}
                              </Text>
                              <Token label={statusToken.label} size="sm" color={statusToken.color} />
                              <Token label={getCategoryLabel(ticket.category)} size="sm" />
                            </HStack>
                            <Text weight="bold" size="base" color="primary">
                              {ticket.subject}
                            </Text>
                          </VStack>

                          <HStack gap={1.5} vAlign="center">
                            <Icon icon={Clock} size="xsm" color="secondary" />
                            <Text type="supporting" size="sm" color="secondary">
                              {formatTime(ticket.updatedAt || ticket.createdAt)}
                            </Text>
                          </HStack>
                        </HStack>

                        <Text type="body" size="sm" color="secondary" display="block">
                          {ticket.description}
                        </Text>

                        {resolvedImg && (
                          <HStack gap={2} vAlign="center">
                            <Button
                              variant="secondary"
                              size="sm"
                              icon={<Icon icon={Paperclip} size="xsm" />}
                              label={t('helpCenter.modalUploadedReady')}
                              onClick={() => setLightboxSrc(resolvedImg)}
                            />
                          </HStack>
                        )}

                        {ticket.adminResponse && (
                          <Banner
                            status="info"
                            title={
                              ticket.handledBy
                                ? `${t('helpCenter.ticketsGmReplyLabel')} · ${ticket.handledBy}`
                                : t('helpCenter.ticketsGmReplyLabel')
                            }
                            description={ticket.adminResponse}
                          />
                        )}

                        {canRate && (
                          <>
                            <Divider />
                            <VStack gap={3} width="100%">
                              <VStack gap={1}>
                                <Text weight="semibold" size="base">
                                  {t('helpCenter.ticketsRateTitle')}
                                </Text>
                                <Text type="supporting" size="sm" color="secondary">
                                  {t('helpCenter.ticketsRateHint')}
                                </Text>
                              </VStack>

                              <HStack gap={1.5} vAlign="center" wrap="wrap">
                                {[1, 2, 3, 4, 5].map((starValue) => (
                                  <Button
                                    key={starValue}
                                    variant={starValue <= currentStars ? 'primary' : 'secondary'}
                                    size="sm"
                                    icon={<Icon icon={Star} size="xsm" />}
                                    label={`${starValue}`}
                                    onClick={() =>
                                      setRatingMap((prev) => ({ ...prev, [ticket.id]: starValue }))
                                    }
                                  />
                                ))}
                              </HStack>

                              <TextArea
                                label={t('helpCenter.ticketsRateCommentLabel')}
                                placeholder={t('helpCenter.ticketsRateCommentPlaceholder')}
                                value={commentMap[ticket.id] || ''}
                                onChange={(val) =>
                                  setCommentMap((prev) => ({ ...prev, [ticket.id]: val }))
                                }
                                rows={2}
                                isOptional
                                width="100%"
                              />

                              <HStack hAlign="end" width="100%">
                                <Button
                                  variant="primary"
                                  size="sm"
                                  icon={<Icon icon={CheckCircle2} size="xsm" />}
                                  label={t('helpCenter.ticketsRateSubmit')}
                                  isLoading={submittingId === ticket.id}
                                  isDisabled={Boolean(submittingId)}
                                  onClick={() => handleRateTicket(ticket)}
                                />
                              </HStack>
                            </VStack>
                          </>
                        )}

                        <Divider />

                        <HStack hAlign="between" vAlign="center" wrap="wrap" gap={2} width="100%">
                          <HStack gap={2} vAlign="center">
                            {typeof ticket.rating === 'number' && (
                              <Token
                                icon={<Icon icon={Star} size="xsm" />}
                                label={t('helpCenter.ticketsRatedSummary', { rating: ticket.rating })}
                                size="sm"
                                color="yellow"
                              />
                            )}
                          </HStack>

                          <Button
                            variant="ghost"
                            size="sm"
                            icon={<Icon icon={MessageSquare} size="xsm" />}
                            label={t('helpCenter.ticketsFollowUpChat')}
                            onClick={() => {
                              onClose();
                              onFollowUpChat(ticket);
                            }}
                          />
                        </HStack>
                      </VStack>
                    </Card>
                  );
                })}
              </VStack>
            )}
          </LayoutContent>
        </Layout>
      </Dialog>

      <Lightbox
        isOpen={Boolean(lightboxSrc)}
        onOpenChange={(open) => {
          if (!open) setLightboxSrc(null);
        }}
        media={
          lightboxSrc
            ? { src: lightboxSrc, alt: t('helpCenter.modalUploadedReady'), type: 'image' }
            : []
        }
        hasZoom
      />
    </>
  );
};
