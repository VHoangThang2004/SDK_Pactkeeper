import React, { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  Paperclip,
  ShieldCheck,
  Receipt,
  Send,
  Sparkles,
} from 'lucide-react';
import { Avatar } from '@astryxdesign/core/Avatar';
import { Badge } from '@astryxdesign/core/Badge';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Divider } from '@astryxdesign/core/Divider';
import { Icon } from '@astryxdesign/core/Icon';
import { Lightbox } from '@astryxdesign/core/Lightbox';
import { HStack, VStack } from '@astryxdesign/core/Stack';
import { StatusDot } from '@astryxdesign/core/StatusDot';
import { Text } from '@astryxdesign/core/Text';
import { Timestamp } from '@astryxdesign/core/Timestamp';
import { Token } from '@astryxdesign/core/Token';
import { useToast } from '@astryxdesign/core/Toast';
import { apiClient } from '../../../core/network/apiClient';
import { usePortalDataStore } from '../../../store/portalDataStore';
import { useSyncStore } from '../../../store/syncStore';
import { useTranslation } from '../../../core/i18n';
import { supportHubService, type SupportMessageDto } from '../services/SupportHubService';
import { resolveSupportAttachmentUrl } from '../supportMedia';
import { MAX_ORDERS_PER_MESSAGE, OrderPickerModal } from './OrderPickerModal';
import { ChatOrderDetailModal } from './ChatOrderDetailModal';

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5MB
const ORDER_REF_REGEX = /\[(?:ORDER:#?|TXN-)(\d+)\]/gi;

function extractOrderRefs(text: string): { orderCodes: string[]; cleanText: string } {
  const orderCodes: string[] = [];
  const seen = new Set<string>();
  const cleanText = text
    .replace(ORDER_REF_REGEX, (_match, code: string) => {
      if (!seen.has(code)) {
        seen.add(code);
        orderCodes.push(code);
      }
      return '';
    })
    .replace(/\s{2,}/g, ' ')
    .trim();
  return { orderCodes, cleanText };
}

export const CounselThreadView: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const showToast = useToast();
  const { setHasUnreadCounsel } = useSyncStore();
  const { history, historyLoaded, fetchHistory, fetchProfile } = usePortalDataStore();
  const { t } = useTranslation();

  const [messages, setMessages] = useState<SupportMessageDto[]>([]);
  const [inputText, setInputText] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isConnected, setIsConnected] = useState(supportHubService.isConnected());
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);
  const [orderPickerOpen, setOrderPickerOpen] = useState(false);
  const [inspectOrderCode, setInspectOrderCode] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const prefilledRef = useRef<string | null>(null);

  useEffect(() => {
    setHasUnreadCounsel(false);
  }, [setHasUnreadCounsel]);

  useEffect(() => {
    if (!historyLoaded) {
      fetchHistory();
    }
  }, [historyLoaded, fetchHistory]);

  useEffect(() => {
    const state = location.state as {
      prefillOrderCode?: string;
      prefillText?: string;
    } | null;

    const prefillOrderCode = state?.prefillOrderCode;
    if (prefillOrderCode && prefilledRef.current !== `order:${prefillOrderCode}`) {
      prefilledRef.current = `order:${prefillOrderCode}`;
      setInputText((prev) => {
        const tag = `[ORDER:#${prefillOrderCode}] `;
        return prev.includes(prefillOrderCode) ? prev : `${tag}${prev}`;
      });
      return;
    }

    const prefillText = state?.prefillText?.trim();
    if (prefillText && prefilledRef.current !== `text:${prefillText}`) {
      prefilledRef.current = `text:${prefillText}`;
      setInputText((prev) => (prev.trim().length > 0 ? prev : `${prefillText} `));
    }
  }, [location.state]);

  useEffect(() => {
    document.getElementById('counsel-chat-end')?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length]);

  const syncChatHistory = useCallback(async () => {
    try {
      const response = await apiClient.get<SupportMessageDto[]>('/api/support/chat', {
        params: { _t: Date.now() },
      });
      if (response.data && Array.isArray(response.data)) {
        setMessages((prev) => {
          if (
            prev.length === response.data.length &&
            prev[prev.length - 1]?.id === response.data[response.data.length - 1]?.id &&
            prev[prev.length - 1]?.text === response.data[response.data.length - 1]?.text
          ) {
            return prev;
          }
          return response.data;
        });
      }
    } catch (error) {
      console.warn('Failed to sync counsel history:', error);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    syncChatHistory();
    supportHubService.connect();

    const unsubMsg = supportHubService.onMessage((_playerId, msg) => {
      if (!isMounted) return;
      setMessages((prev) => {
        if (prev.some((m) => m.id === msg.id)) return prev;
        return [...prev, msg];
      });
    });

    const unsubConn = supportHubService.onConnectionChange((connected) => {
      if (isMounted) setIsConnected(connected);
    });

    const unsubRecon = supportHubService.onReconnected(() => {
      if (isMounted) syncChatHistory();
    });

    const interval = setInterval(() => {
      if (isMounted && document.visibilityState === 'visible') {
        void syncChatHistory();
      }
    }, 2000);

    const handleFocus = () => {
      if (isMounted && document.visibilityState === 'visible') {
        void syncChatHistory();
      }
    };

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleFocus);

    return () => {
      isMounted = false;
      unsubMsg();
      unsubConn();
      unsubRecon();
      clearInterval(interval);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleFocus);
    };
  }, [syncChatHistory]);

  const handleInsertOrderRef = useCallback(
    (orderCode: string) => {
      const existing = extractOrderRefs(inputText).orderCodes;
      if (existing.includes(orderCode)) return;
      if (existing.length >= MAX_ORDERS_PER_MESSAGE) {
        showToast({
          body: t('counsel.orderPickerMaxReached', { max: MAX_ORDERS_PER_MESSAGE }),
          type: 'error',
        });
        return;
      }
      setInputText((prev) => {
        const tag = `[ORDER:#${orderCode}]`;
        if (prev.includes(orderCode)) return prev;
        return prev.trim().length > 0 ? `${prev.trim()} ${tag} ` : `${tag} `;
      });
      showToast({
        body: t('counsel.orderRefInserted', { orderCode }),
        type: 'info',
      });
    },
    [inputText, showToast, t]
  );

  const ordersByCode = useMemo(
    () => new Map(history.map((txn) => [String(txn.orderCode), txn])),
    [history]
  );

  const draftOrderCodes = useMemo(() => extractOrderRefs(inputText).orderCodes, [inputText]);

  const quickTopics = useMemo(
    () => [t('counsel.quickTopic1'), t('counsel.quickTopic2'), t('counsel.quickTopic3')],
    [t]
  );

  const handleSend = async (rawValue?: string) => {
    const trimmed = (rawValue ?? inputText).trim();
    if (!trimmed || isSending) return;

    setInputText('');
    setIsSending(true);
    try {
      const response = await apiClient.post<SupportMessageDto>('/api/support/chat', {
        text: trimmed,
        attachmentUrl: '',
      });
      const sentMsg = response.data;
      if (sentMsg) {
        setMessages((prev) => {
          if (prev.some((m) => m.id === sentMsg.id)) return prev;
          return [...prev, sentMsg];
        });
      }
    } catch (err) {
      console.error('Failed to send message:', err);
      setInputText(trimmed);
      showToast({
        body: t('counsel.sendFailedToast'),
        type: 'error',
      });
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_UPLOAD_BYTES) {
      showToast({
        body: t('counsel.imageTooLarge'),
        type: 'error',
      });
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const uploadResponse = await apiClient.post<{ url: string }>(
        '/api/support/upload',
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      );
      const imageUrl = uploadResponse.data.url;

      const response = await apiClient.post<SupportMessageDto>('/api/support/chat', {
        text: '',
        attachmentUrl: imageUrl,
      });
      const sentMsg = response.data;
      if (sentMsg) {
        setMessages((prev) => {
          if (prev.some((m) => m.id === sentMsg.id)) return prev;
          return [...prev, sentMsg];
        });
      }
    } catch (error) {
      console.error('Image upload failed:', error);
      showToast({
        body: t('counsel.uploadFailedToast'),
        type: 'error',
      });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <Card padding={0} elevation="low" width="100%" className="chatShell">
        {/* Pinned Header */}
        <HStack hAlign="between" vAlign="center" gap={3} padding={4}>
          <HStack gap={3} vAlign="center">
            <Avatar name={t('counsel.keeperOfRecords')} src="/logo.png" size="md" />
            <VStack gap={0.5}>
              <HStack gap={2} vAlign="center" wrap="wrap">
                <Text weight="bold" size="base">
                  {t('counsel.keeperOfRecords')}
                </Text>
                <Token
                  icon={<Icon icon={ShieldCheck} size="xsm" />}
                  label={t('counsel.officialGm')}
                  size="sm"
                  color="yellow"
                />
              </HStack>
              <Text type="supporting" size="sm" color="secondary">
                {isConnected ? t('counsel.liveCounselOnline') : t('counsel.activeCounselService')}
              </Text>
            </VStack>
          </HStack>

          <HStack gap={1.5} vAlign="center">
            <StatusDot
              variant={isConnected ? 'success' : 'warning'}
              label={isConnected ? t('counsel.onlineNotice') : t('counsel.disconnectedNotice')}
              isPulsing={isConnected}
            />
            <Text type="supporting" size="sm" weight="medium" color="secondary">
              {isConnected ? t('counsel.statusLive') : t('counsel.statusSyncing')}
            </Text>
          </HStack>
        </HStack>

        <Divider />

        {/* Scrollable Message Thread */}
        <VStack className="chatMessagesScroll">
          {/* Official Welcome Message Bubble */}
          <VStack gap={1.5} hAlign="start" width="100%">
            <Text type="supporting" size="sm" weight="semibold" color="secondary">
              {t('counsel.keeperOfRecords')}
            </Text>
            <VStack gap={2} className="chatBubbleStaff">
              <Text type="body" size="base" color="primary" display="block">
                {t('counsel.welcomeAutoMsg')}
              </Text>
            </VStack>
          </VStack>

          {/* Quick Topic Chips for effortless 1-click inquiries */}
          <VStack gap={2} hAlign="start" width="100%">
            <HStack gap={1.5} vAlign="center">
              <Icon icon={Sparkles} size="xsm" color="accent" />
              <Text type="supporting" size="sm" weight="semibold" color="secondary">
                {t('counsel.quickTopicsLabel')}
              </Text>
            </HStack>
            <HStack gap={2} wrap="wrap">
              {quickTopics.map((topic, idx) => (
                <Button
                  key={idx}
                  variant="secondary"
                  size="sm"
                  label={topic}
                  onClick={() => setInputText(topic)}
                />
              ))}
            </HStack>
          </VStack>

          {/* Actual Conversation Messages */}
          {messages.map((msg) => {
            const self = msg.sender.toLowerCase() === 'user';
            const resolvedImg = resolveSupportAttachmentUrl(msg.attachmentUrl);
            const { orderCodes, cleanText } = extractOrderRefs(msg.text || '');

            return (
              <VStack
                key={msg.id}
                gap={1}
                hAlign={self ? 'end' : 'start'}
                width="100%"
              >
                <HStack gap={1.5} vAlign="center">
                  <Text type="supporting" size="sm" weight="semibold" color="secondary">
                    {self ? t('counsel.you') : t('counsel.keeperOfRecords')}
                  </Text>
                  <Timestamp value={msg.createdAt} format="time" size="sm" color="secondary" />
                  {self && (
                    <Text type="supporting" size="sm" color="secondary">
                      · {t('counsel.sentLabel')}
                    </Text>
                  )}
                </HStack>

                {orderCodes.map((code) => {
                  const matched = ordersByCode.get(code);
                  const statusUpper = (matched?.status || '').toUpperCase();
                  const isPaid = statusUpper === 'CONFIRMED' || statusUpper === 'PAID';
                  const isPending = statusUpper === 'PENDING';
                  const statusLabel = isPaid
                    ? t('counsel.orderStatusPaid')
                    : isPending
                      ? t('counsel.orderStatusPending')
                      : statusUpper
                        ? t('counsel.orderStatusCancelled')
                        : '';

                  return (
                    <button
                      key={code}
                      type="button"
                      className="chatOrderCardBtn chatOrderCardWrap"
                      onClick={() => setInspectOrderCode(code)}
                      aria-label={`${t('counsel.orderCardLabel', { orderCode: code })} — ${t('counsel.orderCardViewDetails')}`}
                    >
                      <Card variant="muted" padding={3} width="100%">
                        <VStack gap={1.5} width="100%">
                          <HStack hAlign="between" vAlign="center" gap={2} wrap="wrap" width="100%">
                            <HStack gap={1.5} vAlign="center">
                              <Icon icon={Receipt} size="xsm" color="accent" />
                              <Text type="code" size="sm" weight="semibold" hasTabularNumbers>
                                {t('counsel.orderCardLabel', { orderCode: code })}
                              </Text>
                            </HStack>
                            {statusLabel && (
                              <HStack gap={1.5} vAlign="center">
                                <StatusDot
                                  variant={isPaid ? 'success' : isPending ? 'warning' : 'neutral'}
                                  label={statusLabel}
                                />
                                <Token label={statusLabel} size="sm" />
                              </HStack>
                            )}
                          </HStack>
                          <HStack hAlign="between" vAlign="center" gap={2} width="100%">
                            {matched ? (
                              <Text type="supporting" size="sm" color="secondary" hasTabularNumbers>
                                {matched.amount.toLocaleString('vi-VN')} VND
                                {matched.gemsAmount > 0
                                  ? ` · +${matched.gemsAmount.toLocaleString('en-US')} ${t('topup.gems')}`
                                  : ''}
                              </Text>
                            ) : (
                              <Text type="supporting" size="sm" color="secondary">
                                {t('counsel.orderRefLabel')}
                              </Text>
                            )}
                            <HStack gap={0.5} vAlign="center">
                              <Text type="supporting" size="sm" color="accent" weight="medium">
                                {t('counsel.orderCardViewDetails')}
                              </Text>
                              <Icon icon={ChevronRight} size="xsm" color="accent" />
                            </HStack>
                          </HStack>
                        </VStack>
                      </Card>
                    </button>
                  );
                })}

                {(cleanText || resolvedImg) && (
                  <VStack gap={2} className={self ? 'chatBubbleSelf' : 'chatBubbleStaff'}>
                    {cleanText && (
                      <Text type="body" size="base" color="inherit" display="block">
                        {cleanText}
                      </Text>
                    )}
                    {resolvedImg && (
                      <button
                        type="button"
                        className="attachmentBtn"
                        onClick={() => setLightboxSrc(resolvedImg)}
                        aria-label={t('counsel.attachImage')}
                      >
                        <img
                          src={resolvedImg}
                          alt={t('counsel.attachImage')}
                          className="attachmentImg"
                        />
                      </button>
                    )}
                  </VStack>
                )}
              </VStack>
            );
          })}

          <VStack id="counsel-chat-end" />
        </VStack>

        {/* Pinned Composer (Never Clipped) */}
        <VStack gap={2} className="chatComposerBox">
          {draftOrderCodes.length > 0 && (
            <Banner
              status="info"
              icon={<Icon icon={Receipt} size="xsm" />}
              title={t('counsel.orderCardLabel', { orderCode: draftOrderCodes[0] })}
              description={t('counsel.orderProofHint', { orderCode: draftOrderCodes[0] })}
            />
          )}

          <input
            type="file"
            accept="image/*"
            className="hiddenInput"
            ref={fileInputRef}
            onChange={handleFileUpload}
          />

          <textarea
            className="chatTextarea"
            rows={2}
            value={inputText}
            disabled={isUploading || isSending}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              isUploading
                ? t('counsel.uploading')
                : isSending
                  ? t('counsel.sending')
                  : t('counsel.inputPlaceholder')
            }
          />

          <HStack hAlign="between" vAlign="center" wrap="wrap" gap={2} width="100%">
            <HStack gap={2} vAlign="center" wrap="wrap">
              <Button
                variant="secondary"
                size="sm"
                icon={<Icon icon={Paperclip} size="xsm" />}
                label={t('counsel.attachImage')}
                isLoading={isUploading}
                isDisabled={isUploading || isSending}
                onClick={() => fileInputRef.current?.click()}
              />
              <Button
                variant="secondary"
                size="sm"
                icon={<Icon icon={Receipt} size="xsm" />}
                label={t('counsel.attachOrder')}
                endContent={
                  draftOrderCodes.length > 0 ? (
                    <Badge label={`${draftOrderCodes.length}/${MAX_ORDERS_PER_MESSAGE}`} />
                  ) : undefined
                }
                isDisabled={isUploading || isSending}
                onClick={() => {
                  void fetchHistory();
                  setOrderPickerOpen(true);
                }}
              />
            </HStack>

            <HStack gap={3} vAlign="center">
              <Text type="supporting" size="sm" color="secondary" className="desktopOnly">
                {t('counsel.enterToSendHint')}
              </Text>
              <Button
                variant="primary"
                size="md"
                icon={<Icon icon={Send} size="xsm" />}
                label={isSending ? t('counsel.sending') : t('counsel.send')}
                isLoading={isSending}
                isDisabled={isUploading || isSending || !inputText.trim()}
                onClick={() => handleSend()}
              />
            </HStack>
          </HStack>
        </VStack>

        <Lightbox
          isOpen={Boolean(lightboxSrc)}
          onOpenChange={(open) => {
            if (!open) setLightboxSrc(null);
          }}
          media={
            lightboxSrc
              ? { src: lightboxSrc, alt: t('counsel.attachImage'), type: 'image' }
              : []
          }
          hasZoom
        />

        <OrderPickerModal
          isOpen={orderPickerOpen}
          orders={history}
          attachedOrderCodes={draftOrderCodes}
          onClose={() => setOrderPickerOpen(false)}
          onSelectOrder={handleInsertOrderRef}
          onRefresh={async () => {
            await fetchHistory();
          }}
        />

        <ChatOrderDetailModal
          orderCode={inspectOrderCode}
          order={inspectOrderCode ? (ordersByCode.get(inspectOrderCode) ?? null) : null}
          onClose={() => setInspectOrderCode(null)}
          onSynced={async () => {
            await Promise.all([fetchHistory(), fetchProfile()]);
          }}
          onOpenHistory={() => navigate('/profile/history')}
        />
      </Card>
  );
};
