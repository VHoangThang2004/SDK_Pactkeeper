import React, { useState } from 'react';
import { Check, Copy, ExternalLink, Receipt, RefreshCw } from 'lucide-react';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog';
import { Icon } from '@astryxdesign/core/Icon';
import { IconButton } from '@astryxdesign/core/IconButton';
import { HStack, Layout, LayoutContent, LayoutFooter, VStack } from '@astryxdesign/core/Layout';
import { MetadataList, MetadataListItem } from '@astryxdesign/core/MetadataList';
import { StatusDot } from '@astryxdesign/core/StatusDot';
import { Text } from '@astryxdesign/core/Text';
import { Token } from '@astryxdesign/core/Token';
import { useToast } from '@astryxdesign/core/Toast';
import { apiClient } from '../../../core/network/apiClient';
import { useTranslation } from '../../../core/i18n';
import type { PaymentHistory } from '../../../store/portalDataStore';

interface ChatOrderDetailModalProps {
  orderCode: string | null;
  order: PaymentHistory | null;
  onClose: () => void;
  onSynced: () => Promise<void>;
  onOpenHistory: () => void;
}

export const ChatOrderDetailModal: React.FC<ChatOrderDetailModalProps> = ({
  orderCode,
  order,
  onClose,
  onSynced,
  onOpenHistory,
}) => {
  const { t, language } = useTranslation();
  const showToast = useToast();
  const [copied, setCopied] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  if (!orderCode) return null;

  const statusUpper = (order?.status || '').toUpperCase();
  const isPaid = statusUpper === 'PAID' || statusUpper === 'CONFIRMED';
  const isPending = statusUpper === 'PENDING';
  const statusLabel = isPaid
    ? t('counsel.orderStatusPaid')
    : isPending
      ? t('counsel.orderStatusPending')
      : order
        ? t('counsel.orderStatusCancelled')
        : '';

  const formatTime = (iso?: string | null) => {
    if (!iso) return '—';
    try {
      return new Date(iso).toLocaleString(language === 'vi' ? 'vi-VN' : 'en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
    } catch {
      return iso;
    }
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(`#${orderCode}`);
    setCopied(true);
    showToast({
      body: t('history.orderIdCopied', { orderCode }),
      type: 'info',
    });
    window.setTimeout(() => setCopied(false), 1500);
  };

  const handleSync = async () => {
    if (isSyncing) return;
    setIsSyncing(true);
    try {
      await apiClient.post(`/api/payment/sync/${orderCode}`);
      await onSynced();
      showToast({
        body: t('counsel.orderSyncedToast', { orderCode }),
        type: 'info',
      });
    } catch {
      showToast({
        body: t('counsel.orderSyncFailToast', { orderCode }),
        type: 'error',
      });
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <Dialog
      isOpen={Boolean(orderCode)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      width={520}
      purpose="info"
    >
      <Layout
        height="auto"
        defaultHasDividers={false}
        header={
          <DialogHeader
            title={t('history.orderDetailsTitle')}
            subtitle={t('history.orderDetailsSubtitle')}
            startContent={<Icon icon={Receipt} color="accent" size="md" />}
            onOpenChange={(open) => {
              if (!open) onClose();
            }}
            hasDivider
          />
        }
        footer={
          <LayoutFooter>
            <HStack
              hAlign="between"
              vAlign="center"
              paddingInline={5}
              paddingBlock={3}
              wrap="wrap"
              gap={2}
              width="100%"
            >
              <Button
                variant="secondary"
                size="sm"
                icon={<Icon icon={ExternalLink} size="xsm" />}
                label={t('counsel.orderDetailOpenHistory')}
                onClick={() => {
                  onClose();
                  onOpenHistory();
                }}
              />

              <HStack gap={2} vAlign="center" wrap="wrap">
                {isPending && (
                  <Button
                    variant="primary"
                    size="sm"
                    icon={<Icon icon={RefreshCw} size="xsm" />}
                    label={isSyncing ? t('counsel.syncingOrder') : t('counsel.syncOrderBtn')}
                    isLoading={isSyncing}
                    onClick={handleSync}
                  />
                )}
                {isPending && order?.checkoutUrl && (
                  <Button
                    variant="secondary"
                    size="sm"
                    label={t('history.payWithVietQr')}
                    onClick={() => window.open(order.checkoutUrl, '_blank', 'noopener,noreferrer')}
                  />
                )}
                <Button variant="ghost" size="sm" label={t('common.close')} onClick={onClose} />
              </HStack>
            </HStack>
          </LayoutFooter>
        }
      >
        <LayoutContent padding={5} isScrollable={false}>
          <VStack gap={4} width="100%">
            {!order && (
              <Banner
                status="info"
                title={t('counsel.orderCardLabel', { orderCode })}
                description={t('counsel.orderDetailNotFoundDesc')}
              />
            )}

            <MetadataList>
              <MetadataListItem label={t('history.order')}>
                <HStack gap={1.5} vAlign="center">
                  <Text type="code" weight="semibold" hasTabularNumbers>
                    {t('counsel.orderCardLabel', { orderCode })}
                  </Text>
                  <IconButton
                    variant="ghost"
                    size="sm"
                    label={t('history.copyOrderId')}
                    icon={
                      <Icon
                        icon={copied ? Check : Copy}
                        size="xsm"
                        color={copied ? 'success' : 'secondary'}
                      />
                    }
                    onClick={handleCopyCode}
                  />
                </HStack>
              </MetadataListItem>

              {order && (
                <>
                  <MetadataListItem label={t('history.receiptDelivery')}>
                    <HStack gap={1.5} vAlign="center">
                      <StatusDot
                        variant={isPaid ? 'success' : isPending ? 'warning' : 'neutral'}
                        label={statusLabel}
                      />
                      <Token
                        size="sm"
                        color={isPaid ? 'green' : isPending ? 'yellow' : 'gray'}
                        label={statusLabel}
                      />
                    </HStack>
                  </MetadataListItem>

                  <MetadataListItem label={t('history.paidTithe')}>
                    <Text weight="semibold" hasTabularNumbers>
                      {order.amount.toLocaleString('vi-VN')} VND
                    </Text>
                  </MetadataListItem>

                  <MetadataListItem label={t('history.reward')}>
                    <Text weight="semibold" hasTabularNumbers>
                      {order.gemsAmount > 0
                        ? `+${order.gemsAmount.toLocaleString('en-US')} ${t('topup.gems')}`
                        : t('history.pactPackage')}
                    </Text>
                  </MetadataListItem>

                  <MetadataListItem label={t('history.receiptPaymentMethod')}>
                    PayOS VietQR
                  </MetadataListItem>

                  <MetadataListItem label={t('history.receiptTime')}>
                    <Text type="supporting" size="sm" hasTabularNumbers>
                      {formatTime(order.createdAt)}
                    </Text>
                  </MetadataListItem>

                  {order.confirmedAt && (
                    <MetadataListItem label={t('counsel.orderDetailConfirmedAt')}>
                      <Text type="supporting" size="sm" hasTabularNumbers>
                        {formatTime(order.confirmedAt)}
                      </Text>
                    </MetadataListItem>
                  )}
                </>
              )}
            </MetadataList>
          </VStack>
        </LayoutContent>
      </Layout>
    </Dialog>
  );
};
