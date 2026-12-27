import React, { useEffect, useRef, useState } from 'react';
import {
  Bug,
  ShieldAlert,
  RefreshCw,
  UserCog,
  Paperclip,
  Trash2,
  ExternalLink,
  MessageSquare,
  CheckCircle2,
  Receipt,
  Info,
} from 'lucide-react';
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
import { StatusDot } from '@astryxdesign/core/StatusDot';
import { Tab, TabList } from '@astryxdesign/core/TabList';
import { Text } from '@astryxdesign/core/Text';
import { TextArea } from '@astryxdesign/core/TextArea';
import { TextInput } from '@astryxdesign/core/TextInput';
import { Token } from '@astryxdesign/core/Token';
import { useToast } from '@astryxdesign/core/Toast';
import { apiClient } from '../../../core/network/apiClient';
import { useAuthStore } from '../../../store/authStore';
import {
  usePortalDataStore,
  type PaymentHistory,
  type SupportTicketDto,
} from '../../../store/portalDataStore';
import { useTranslation } from '../../../core/i18n';
import type { SelfServiceActionId } from '../../../data/helpCenterData';

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

interface SelfServiceActionModalProps {
  activeAction: SelfServiceActionId | null;
  onClose: () => void;
  onNavigateSupport: (prefill?: { prefillOrderCode?: string; prefillText?: string }) => void;
  onOpenTickets: () => void;
}

type FeedbackCategory = 'BUG' | 'UI' | 'NETWORK' | 'SUGGESTION';
type ReportCategory = 'CHEATING' | 'MATCH_ABUSE' | 'APPEAL';
type AccountTab = 'username' | 'password';

function extractErrorMessage(err: unknown, fallback: string): string {
  const resData = (err as { response?: { data?: unknown } })?.response?.data;
  if (typeof resData === 'string' && resData.trim().length > 0) return resData.trim();
  if (resData && typeof resData === 'object' && 'message' in resData) {
    const msg = (resData as { message?: unknown }).message;
    if (typeof msg === 'string' && msg.trim().length > 0) return msg.trim();
  }
  return fallback;
}

export const SelfServiceActionModal: React.FC<SelfServiceActionModalProps> = ({
  activeAction,
  onClose,
  onNavigateSupport,
  onOpenTickets,
}) => {
  const { t } = useTranslation();
  const showToast = useToast();
  const { username, playerId, updateUsername } = useAuthStore();
  const {
    history,
    historyLoaded,
    fetchHistory,
    fetchProfile,
    setProfileUsername,
    upsertTicket,
    gameVersion,
  } = usePortalDataStore();

  // Feedback / Bug Report state
  const [feedbackCat, setFeedbackCat] = useState<FeedbackCategory>('BUG');
  const [feedbackSummary, setFeedbackSummary] = useState('');
  const [feedbackDetails, setFeedbackDetails] = useState('');

  // Report Player / Appeal state
  const [reportType, setReportType] = useState<ReportCategory>('CHEATING');
  const [reportTarget, setReportTarget] = useState('');
  const [reportDetails, setReportDetails] = useState('');

  // Shared attachment + submit state
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [attachmentName, setAttachmentName] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitDone, setSubmitDone] = useState(false);
  const [createdTicketCode, setCreatedTicketCode] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Order Sync state
  const [syncingOrderCode, setSyncingOrderCode] = useState<string | null>(null);

  // Account Management state
  const [accountTab, setAccountTab] = useState<AccountTab>('username');
  const [newUsername, setNewUsername] = useState(username || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [accountError, setAccountError] = useState<string | null>(null);

  useEffect(() => {
    if (!activeAction) return;
    setSubmitDone(false);
    setCreatedTicketCode(null);
    setAccountError(null);
    setAttachmentUrl('');
    setAttachmentName('');
    setFeedbackSummary('');
    setFeedbackDetails('');
    setReportTarget('');
    setReportDetails('');
    setNewUsername(username || '');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');

    if (activeAction === 'order-sync' && !historyLoaded) {
      fetchHistory();
    }
  }, [activeAction, username, historyLoaded, fetchHistory]);

  if (!activeAction) return null;

  const handleUploadScreenshot = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_UPLOAD_BYTES) {
      showToast({ body: t('helpCenter.modalImageTooLarge'), type: 'error' });
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await apiClient.post<{ url: string }>('/api/support/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.data?.url) {
        setAttachmentUrl(res.data.url);
        setAttachmentName(file.name);
      }
    } catch {
      showToast({ body: t('helpCenter.modalUploadFailed'), type: 'error' });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmitSupportTicket = async () => {
    if (isSubmitting || isUploading) return;

    let category = 'FEEDBACK';
    let subCategory = '';
    let subject = '';
    let description = '';
    let targetReference = '';
    let fallbackChatText = '';

    if (activeAction === 'feedback') {
      const summary = feedbackSummary.trim();
      const details = feedbackDetails.trim();
      if (!summary || !details) return;
      category = feedbackCat === 'SUGGESTION' ? 'FEEDBACK' : 'BUG';
      subCategory = feedbackCat;
      subject = summary;
      description = details;
      const versionTag = gameVersion?.latestVersion ? ` | Build v${gameVersion.latestVersion}` : '';
      fallbackChatText = `[BUG-REPORT:${feedbackCat}${versionTag}]\nSummary: ${summary}\nDetails: ${details}\nUID: ${playerId || 'N/A'}`;
    } else if (activeAction === 'report-player') {
      const details = reportDetails.trim();
      if (!details) return;
      category = reportType === 'APPEAL' ? 'ACCOUNT_APPEAL' : 'REPORT_PLAYER';
      subCategory = reportType;
      targetReference = reportTarget.trim();
      subject =
        reportType === 'APPEAL'
          ? t('helpCenter.reportTypeAppeal')
          : reportType === 'MATCH_ABUSE'
            ? t('helpCenter.reportTypeThrow')
            : t('helpCenter.reportTypeCheating');
      if (targetReference) {
        subject = `${subject} — ${targetReference}`;
      }
      description = details;
      const targetLine = targetReference ? `\nTarget/Match: ${targetReference}` : '';
      const prefix = reportType === 'APPEAL' ? 'ACCOUNT-APPEAL' : `PLAYER-REPORT:${reportType}`;
      fallbackChatText = `[${prefix}]${targetLine}\nDetails: ${details}\nReporter UID: ${playerId || 'N/A'}`;
    } else {
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await apiClient.post<SupportTicketDto>('/api/support/tickets', {
        category,
        subCategory,
        subject,
        description,
        targetReference,
        clientVersion: gameVersion?.latestVersion ?? '',
        attachmentUrl: attachmentUrl || '',
      });
      if (res.data) {
        upsertTicket(res.data);
        setCreatedTicketCode(res.data.ticketCode);
      }
      setSubmitDone(true);
      showToast({
        body: res.data?.ticketCode
          ? t('helpCenter.ticketsCreatedCode', { code: res.data.ticketCode })
          : t('helpCenter.modalSentSuccess'),
        type: 'info',
      });
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      if (status === 404 || status === 405) {
        try {
          await apiClient.post('/api/support/chat', {
            text: fallbackChatText,
            attachmentUrl: attachmentUrl || '',
          });
          setSubmitDone(true);
          showToast({ body: t('helpCenter.modalSentSuccess'), type: 'info' });
          return;
        } catch {
          // Fall through to error toast
        }
      }
      showToast({ body: t('helpCenter.modalSendFailed'), type: 'error' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSyncOrder = async (txn: PaymentHistory) => {
    if (syncingOrderCode) return;
    setSyncingOrderCode(txn.orderCode);
    try {
      await apiClient.post(`/api/payment/sync/${txn.orderCode}`);
      await Promise.all([fetchHistory(), fetchProfile()]);
      showToast({
        body: t('helpCenter.orderSyncSuccess', { orderCode: txn.orderCode }),
        type: 'info',
      });
    } catch {
      showToast({ body: t('helpCenter.orderSyncFailed'), type: 'error' });
    } finally {
      setSyncingOrderCode(null);
    }
  };

  const handleSaveUsername = async () => {
    const trimmed = newUsername.trim();
    if (trimmed.length < 3 || trimmed.length > 24) {
      setAccountError(t('helpCenter.accountUsernameInvalid'));
      return;
    }

    setAccountError(null);
    setIsSubmitting(true);
    try {
      await apiClient.patch('/api/auth/username', { newUsername: trimmed });
      updateUsername(trimmed);
      setProfileUsername(trimmed);
      showToast({
        body: t('helpCenter.accountUsernameSuccess', { name: trimmed }),
        type: 'info',
      });
      onClose();
    } catch (err) {
      setAccountError(extractErrorMessage(err, t('helpCenter.accountUsernameError')));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSavePassword = async () => {
    if (newPassword.length < 6) {
      setAccountError(t('helpCenter.accountPasswordTooShort'));
      return;
    }
    if (newPassword !== confirmPassword) {
      setAccountError(t('helpCenter.accountPasswordMismatch'));
      return;
    }

    setAccountError(null);
    setIsSubmitting(true);
    try {
      await apiClient.post('/api/auth/change-password', {
        currentPassword,
        newPassword,
      });
      showToast({ body: t('helpCenter.accountPasswordSuccess'), type: 'info' });
      onClose();
    } catch (err) {
      setAccountError(extractErrorMessage(err, t('helpCenter.accountPasswordError')));
    } finally {
      setIsSubmitting(false);
    }
  };

  const headerConfig = (() => {
    switch (activeAction) {
      case 'feedback':
        return {
          title: t('helpCenter.actionFeedbackTitle'),
          subtitle: t('helpCenter.actionFeedbackDesc'),
          icon: Bug,
        };
      case 'report-player':
        return {
          title: t('helpCenter.actionReportTitle'),
          subtitle: t('helpCenter.actionReportDesc'),
          icon: ShieldAlert,
        };
      case 'order-sync':
        return {
          title: t('helpCenter.actionOrderSyncTitle'),
          subtitle: t('helpCenter.actionOrderSyncDesc'),
          icon: RefreshCw,
        };
      case 'account':
        return {
          title: t('helpCenter.actionAccountTitle'),
          subtitle: t('helpCenter.actionAccountDesc'),
          icon: UserCog,
        };
    }
  })();

  const canSubmitFeedback =
    feedbackSummary.trim().length > 0 && feedbackDetails.trim().length > 0 && !isUploading;
  const canSubmitReport = reportDetails.trim().length > 0 && !isUploading;
  const recentOrders = history.slice(0, 6);

  const renderAttachmentPicker = () => (
    <VStack gap={2} width="100%">
      <input
        type="file"
        accept="image/jpeg,image/png,image/gif,image/webp"
        className="hiddenInput"
        ref={fileInputRef}
        onChange={handleUploadScreenshot}
      />
      <HStack gap={2} vAlign="center" wrap="wrap">
        <Button
          variant="secondary"
          size="sm"
          icon={<Icon icon={Paperclip} size="xsm" />}
          label={isUploading ? t('helpCenter.modalUploading') : t('helpCenter.modalAttachScreenshot')}
          isLoading={isUploading}
          isDisabled={isUploading || isSubmitting}
          onClick={() => fileInputRef.current?.click()}
        />
        {attachmentUrl && (
          <HStack gap={1.5} vAlign="center">
            <Token
              label={`${t('helpCenter.modalUploadedReady')}: ${attachmentName}`}
              size="sm"
              color="green"
            />
            <Button
              variant="ghost"
              size="sm"
              icon={<Icon icon={Trash2} size="xsm" />}
              label={t('helpCenter.modalRemoveAttachment')}
              onClick={() => {
                setAttachmentUrl('');
                setAttachmentName('');
              }}
            />
          </HStack>
        )}
      </HStack>
    </VStack>
  );

  return (
    <Dialog
      isOpen={Boolean(activeAction)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      width={660}
      purpose="info"
    >
      <Layout
        height="fill"
        defaultHasDividers={false}
        header={
          <DialogHeader
            title={headerConfig.title}
            subtitle={headerConfig.subtitle}
            startContent={<Icon icon={headerConfig.icon} color="accent" size="md" />}
            onOpenChange={(open) => {
              if (!open) onClose();
            }}
          />
        }
        footer={
          <LayoutFooter>
            <HStack
              hAlign="end"
              vAlign="center"
              gap={2}
              paddingInline={5}
              paddingBlock={3}
              width="100%"
            >
              <Button variant="ghost" size="sm" label={t('common.close')} onClick={onClose} />

              {submitDone && (activeAction === 'feedback' || activeAction === 'report-player') && (
                <>
                  {createdTicketCode && (
                    <Button
                      variant="primary"
                      size="sm"
                      label={t('helpCenter.ticketsViewProgressCta')}
                      onClick={() => {
                        onClose();
                        onOpenTickets();
                      }}
                    />
                  )}
                  <Button
                    variant={createdTicketCode ? 'secondary' : 'primary'}
                    size="sm"
                    icon={<Icon icon={MessageSquare} size="xsm" />}
                    label={t('helpCenter.modalSentOpenChat')}
                    onClick={() => {
                      onClose();
                      onNavigateSupport(
                        createdTicketCode
                          ? { prefillText: `[TICKET-${createdTicketCode}] ` }
                          : undefined
                      );
                    }}
                  />
                </>
              )}

              {!submitDone && activeAction === 'feedback' && (
                <Button
                  variant="primary"
                  size="sm"
                  label={isSubmitting ? t('helpCenter.modalSubmitting') : t('helpCenter.modalSubmit')}
                  isLoading={isSubmitting}
                  isDisabled={!canSubmitFeedback || isSubmitting}
                  onClick={handleSubmitSupportTicket}
                />
              )}

              {!submitDone && activeAction === 'report-player' && (
                <Button
                  variant="primary"
                  size="sm"
                  label={isSubmitting ? t('helpCenter.modalSubmitting') : t('helpCenter.modalSubmit')}
                  isLoading={isSubmitting}
                  isDisabled={!canSubmitReport || isSubmitting}
                  onClick={handleSubmitSupportTicket}
                />
              )}

              {activeAction === 'account' && accountTab === 'username' && (
                <Button
                  variant="primary"
                  size="sm"
                  label={t('helpCenter.accountUsernameSave')}
                  isLoading={isSubmitting}
                  isDisabled={isSubmitting || !newUsername.trim()}
                  onClick={handleSaveUsername}
                />
              )}

              {activeAction === 'account' && accountTab === 'password' && (
                <Button
                  variant="primary"
                  size="sm"
                  label={t('helpCenter.accountPasswordSave')}
                  isLoading={isSubmitting}
                  isDisabled={
                    isSubmitting || !currentPassword || !newPassword || !confirmPassword
                  }
                  onClick={handleSavePassword}
                />
              )}
            </HStack>
          </LayoutFooter>
        }
      >
        <LayoutContent padding={5}>
          {/* 1. FEEDBACK / BUG REPORT */}
          {activeAction === 'feedback' && (
            <VStack gap={4} width="100%">
              {submitDone ? (
                <Banner
                  status="success"
                  icon={<Icon icon={CheckCircle2} size="sm" />}
                  title={
                    createdTicketCode
                      ? t('helpCenter.ticketsCreatedCode', { code: createdTicketCode })
                      : t('helpCenter.modalSentSuccess')
                  }
                  description={t('helpCenter.contactSla')}
                />
              ) : (
                <>
                  <VStack gap={2} width="100%">
                    <Text type="label" size="base" weight="semibold">
                      {t('helpCenter.feedbackCategoryLabel')}
                    </Text>
                    <HStack gap={2} wrap="wrap">
                      {(
                        [
                          { id: 'BUG', label: t('helpCenter.feedbackCatBug') },
                          { id: 'UI', label: t('helpCenter.feedbackCatUi') },
                          { id: 'NETWORK', label: t('helpCenter.feedbackCatNetwork') },
                          { id: 'SUGGESTION', label: t('helpCenter.feedbackCatSuggestion') },
                        ] as const
                      ).map((item) => (
                        <Button
                          key={item.id}
                          variant={feedbackCat === item.id ? 'primary' : 'secondary'}
                          size="sm"
                          label={item.label}
                          onClick={() => setFeedbackCat(item.id)}
                        />
                      ))}
                    </HStack>
                  </VStack>

                  <TextInput
                    label={t('helpCenter.feedbackSummaryLabel')}
                    placeholder={t('helpCenter.feedbackSummaryPlaceholder')}
                    value={feedbackSummary}
                    onChange={setFeedbackSummary}
                    isRequired
                    width="100%"
                  />

                  <TextArea
                    label={t('helpCenter.feedbackDetailsLabel')}
                    placeholder={t('helpCenter.feedbackDetailsPlaceholder')}
                    value={feedbackDetails}
                    onChange={setFeedbackDetails}
                    rows={4}
                    isRequired
                    width="100%"
                  />

                  {renderAttachmentPicker()}
                </>
              )}
            </VStack>
          )}

          {/* 2. REPORT PLAYER / APPEAL */}
          {activeAction === 'report-player' && (
            <VStack gap={4} width="100%">
              {submitDone ? (
                <Banner
                  status="success"
                  icon={<Icon icon={CheckCircle2} size="sm" />}
                  title={
                    createdTicketCode
                      ? t('helpCenter.ticketsCreatedCode', { code: createdTicketCode })
                      : t('helpCenter.modalSentSuccess')
                  }
                  description={t('helpCenter.contactSla')}
                />
              ) : (
                <>
                  <VStack gap={2} width="100%">
                    <Text type="label" size="base" weight="semibold">
                      {t('helpCenter.reportTypeLabel')}
                    </Text>
                    <HStack gap={2} wrap="wrap">
                      {(
                        [
                          { id: 'CHEATING', label: t('helpCenter.reportTypeCheating') },
                          { id: 'MATCH_ABUSE', label: t('helpCenter.reportTypeThrow') },
                          { id: 'APPEAL', label: t('helpCenter.reportTypeAppeal') },
                        ] as const
                      ).map((item) => (
                        <Button
                          key={item.id}
                          variant={reportType === item.id ? 'primary' : 'secondary'}
                          size="sm"
                          label={item.label}
                          onClick={() => setReportType(item.id)}
                        />
                      ))}
                    </HStack>
                  </VStack>

                  <TextInput
                    label={t('helpCenter.reportTargetLabel')}
                    placeholder={t('helpCenter.reportTargetPlaceholder')}
                    value={reportTarget}
                    onChange={setReportTarget}
                    isOptional
                    width="100%"
                  />

                  <TextArea
                    label={t('helpCenter.reportDetailsLabel')}
                    placeholder={t('helpCenter.reportDetailsPlaceholder')}
                    value={reportDetails}
                    onChange={setReportDetails}
                    rows={4}
                    isRequired
                    width="100%"
                  />

                  {renderAttachmentPicker()}
                </>
              )}
            </VStack>
          )}

          {/* 3. PAYOS ORDER RECONCILIATION */}
          {activeAction === 'order-sync' && (
            <VStack gap={3} width="100%">
              {recentOrders.length === 0 ? (
                <EmptyState
                  icon={<Icon icon={Receipt} size="lg" color="secondary" />}
                  title={t('helpCenter.orderSyncEmptyTitle')}
                  description={t('helpCenter.orderSyncEmptyDesc')}
                />
              ) : (
                recentOrders.map((txn) => {
                  const statusUpper = (txn.status || '').toUpperCase();
                  const isPaid = statusUpper === 'CONFIRMED' || statusUpper === 'PAID';
                  const isPending = statusUpper === 'PENDING';
                  const isSyncingThis = syncingOrderCode === txn.orderCode;

                  return (
                    <Card key={txn.orderCode} variant="muted" padding={3} width="100%">
                      <HStack hAlign="between" vAlign="center" wrap="wrap" gap={3} width="100%">
                        <VStack gap={1}>
                          <HStack gap={2} vAlign="center">
                            <StatusDot
                              variant={isPaid ? 'success' : isPending ? 'warning' : 'neutral'}
                              label={statusUpper}
                            />
                            <Text weight="bold" size="base" hasTabularNumbers>
                              Order #{txn.orderCode}
                            </Text>
                            <Token label={statusUpper} size="sm" />
                          </HStack>
                          <Text type="supporting" size="sm" color="secondary" hasTabularNumbers>
                            {txn.amount.toLocaleString('vi-VN')} VND · +
                            {txn.gemsAmount.toLocaleString('en-US')} {t('topup.gems')}
                          </Text>
                        </VStack>

                        <HStack gap={2} vAlign="center" wrap="wrap">
                          {isPending && (
                            <Button
                              variant="primary"
                              size="sm"
                              icon={<Icon icon={RefreshCw} size="xsm" />}
                              label={
                                isSyncingThis
                                  ? t('helpCenter.orderSyncing')
                                  : t('helpCenter.orderSyncButton')
                              }
                              isLoading={isSyncingThis}
                              isDisabled={Boolean(syncingOrderCode)}
                              onClick={() => handleSyncOrder(txn)}
                            />
                          )}
                          {isPending && txn.checkoutUrl && (
                            <Button
                              variant="secondary"
                              size="sm"
                              icon={<Icon icon={ExternalLink} size="xsm" />}
                              label={t('helpCenter.orderPayNowBtn')}
                              onClick={() => {
                                window.open(txn.checkoutUrl, '_blank', 'noopener,noreferrer');
                              }}
                            />
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            icon={<Icon icon={MessageSquare} size="xsm" />}
                            label={t('helpCenter.orderEscalateBtn')}
                            onClick={() => {
                              onClose();
                              onNavigateSupport({ prefillOrderCode: txn.orderCode });
                            }}
                          />
                        </HStack>
                      </HStack>
                    </Card>
                  );
                })
              )}
            </VStack>
          )}

          {/* 4. ACCOUNT MANAGEMENT */}
          {activeAction === 'account' && (
            <VStack gap={4} width="100%">
              <TabList
                value={accountTab}
                onChange={(val) => {
                  setAccountTab(val as AccountTab);
                  setAccountError(null);
                }}
                hasDivider
              >
                <Tab value="username" label={t('helpCenter.accountTabUsername')} />
                <Tab value="password" label={t('helpCenter.accountTabPassword')} />
              </TabList>

              {accountError && <Banner status="error" title={accountError} />}

              {accountTab === 'username' ? (
                <VStack gap={3} width="100%">
                  <TextInput
                    label={t('helpCenter.accountUsernameLabel')}
                    description={t('helpCenter.accountUsernameHint')}
                    placeholder={t('helpCenter.accountUsernamePlaceholder')}
                    value={newUsername}
                    onChange={setNewUsername}
                    isRequired
                    width="100%"
                  />
                </VStack>
              ) : (
                <VStack gap={3} width="100%">
                  <Banner
                    status="info"
                    icon={<Icon icon={Info} size="sm" />}
                    title={t('helpCenter.accountTabPassword')}
                    description={t('helpCenter.accountPasswordNotice')}
                  />
                  <Divider />
                  <TextInput
                    type="password"
                    label={t('helpCenter.accountCurrentPwLabel')}
                    value={currentPassword}
                    onChange={setCurrentPassword}
                    isRequired
                    width="100%"
                  />
                  <TextInput
                    type="password"
                    label={t('helpCenter.accountNewPwLabel')}
                    value={newPassword}
                    onChange={setNewPassword}
                    isRequired
                    width="100%"
                  />
                  <TextInput
                    type="password"
                    label={t('helpCenter.accountConfirmPwLabel')}
                    value={confirmPassword}
                    onChange={setConfirmPassword}
                    isRequired
                    width="100%"
                  />
                </VStack>
              )}
            </VStack>
          )}
        </LayoutContent>
      </Layout>
    </Dialog>
  );
};
