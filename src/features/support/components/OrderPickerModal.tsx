import React, { useMemo, useState } from 'react';
import { Check, Inbox, Receipt, RefreshCw, Search, X } from 'lucide-react';
import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Icon } from '@astryxdesign/core/Icon';
import { IconButton } from '@astryxdesign/core/IconButton';
import { HStack, Layout, LayoutContent, LayoutFooter, VStack } from '@astryxdesign/core/Layout';
import { StatusDot } from '@astryxdesign/core/StatusDot';
import { Tab, TabList } from '@astryxdesign/core/TabList';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { Token } from '@astryxdesign/core/Token';
import { useTranslation } from '../../../core/i18n';
import type { PaymentHistory } from '../../../store/portalDataStore';

type OrderFilter = 'ALL' | 'PENDING' | 'PAID' | 'CANCELLED';

export const MAX_ORDERS_PER_MESSAGE = 3;

interface OrderPickerModalProps {
  isOpen: boolean;
  orders: PaymentHistory[];
  attachedOrderCodes: string[];
  onClose: () => void;
  onSelectOrder: (orderCode: string) => void;
  onRefresh: () => Promise<void>;
}

function normalizeStatus(status?: string): 'PAID' | 'PENDING' | 'CANCELLED' {
  const s = (status || '').toUpperCase();
  if (s === 'PAID' || s === 'CONFIRMED') return 'PAID';
  if (s === 'PENDING') return 'PENDING';
  return 'CANCELLED';
}

export const OrderPickerModal: React.FC<OrderPickerModalProps> = ({
  isOpen,
  orders,
  attachedOrderCodes,
  onClose,
  onSelectOrder,
  onRefresh,
}) => {
  const { t, language } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderFilter>('ALL');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const attachedSet = useMemo(() => new Set(attachedOrderCodes), [attachedOrderCodes]);
  const isAtLimit = attachedOrderCodes.length >= MAX_ORDERS_PER_MESSAGE;

  const sortedOrders = useMemo(
    () =>
      [...orders].sort(
        (a, b) => (new Date(b.createdAt).getTime() || 0) - (new Date(a.createdAt).getTime() || 0)
      ),
    [orders]
  );

  const counts = useMemo(() => {
    let pending = 0;
    let paid = 0;
    let cancelled = 0;
    for (const o of sortedOrders) {
      const st = normalizeStatus(o.status);
      if (st === 'PENDING') pending += 1;
      else if (st === 'PAID') paid += 1;
      else cancelled += 1;
    }
    return { all: sortedOrders.length, pending, paid, cancelled };
  }, [sortedOrders]);

  const filteredOrders = useMemo(() => {
    const raw = searchQuery.trim().toLowerCase();
    const clean = raw.replace(/^(order\s*#|đơn\s*#|txn-|#)/i, '').trim();
    return sortedOrders.filter((o) => {
      const st = normalizeStatus(o.status);
      if (statusFilter !== 'ALL' && st !== statusFilter) return false;
      if (!raw) return true;
      const hay = `order #${o.orderCode} txn-${o.orderCode} ${o.amount} ${o.gemsAmount}`.toLowerCase();
      return hay.includes(raw) || (clean.length > 0 && hay.includes(clean));
    });
  }, [sortedOrders, statusFilter, searchQuery]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setIsRefreshing(false);
    }
  };

  const formatTime = (iso?: string) => {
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
    <Dialog
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      width={680}
      purpose="info"
    >
      <Layout
        height="fill"
        defaultHasDividers={false}
        header={
          <VStack gap={0} width="100%">
            <DialogHeader
              title={t('counsel.orderPickerTitle')}
              subtitle={t('counsel.orderPickerSubtitle', { max: MAX_ORDERS_PER_MESSAGE })}
              startContent={<Icon icon={Receipt} color="accent" size="md" />}
              onOpenChange={(open) => {
                if (!open) onClose();
              }}
              hasDivider={false}
            />

            <VStack gap={3} paddingInline={5} paddingBlockEnd={2} width="100%">
              <HStack gap={2} vAlign="center" width="100%">
                <TextInput
                  type="search"
                  label={t('counsel.orderPickerTitle')}
                  isLabelHidden
                  placeholder={t('counsel.orderPickerSearchPlaceholder')}
                  value={searchQuery}
                  onChange={setSearchQuery}
                  startIcon={Search}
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

              <TabList
                value={statusFilter}
                onChange={(val) => setStatusFilter(val as OrderFilter)}
                hasDivider
              >
                <Tab
                  value="ALL"
                  label={t('history.tabAll')}
                  endContent={<Badge label={counts.all} />}
                />
                <Tab
                  value="PENDING"
                  label={t('counsel.orderStatusPending')}
                  endContent={
                    counts.pending > 0 ? <Badge label={counts.pending} variant="warning" /> : undefined
                  }
                />
                <Tab
                  value="PAID"
                  label={t('counsel.orderStatusPaid')}
                  endContent={counts.paid > 0 ? <Badge label={counts.paid} /> : undefined}
                />
                <Tab
                  value="CANCELLED"
                  label={t('counsel.orderStatusCancelled')}
                  endContent={counts.cancelled > 0 ? <Badge label={counts.cancelled} /> : undefined}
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
              wrap="wrap"
              gap={2}
              width="100%"
            >
              <HStack gap={2} vAlign="center">
                <Button
                  variant="secondary"
                  size="sm"
                  icon={<Icon icon={RefreshCw} size="xsm" />}
                  label={t('common.refresh')}
                  isLoading={isRefreshing}
                  onClick={handleRefresh}
                />
                <Text type="supporting" size="sm" color="secondary" hasTabularNumbers>
                  {t('counsel.orderPickerLimitHint', {
                    count: attachedOrderCodes.length,
                    max: MAX_ORDERS_PER_MESSAGE,
                  })}
                </Text>
              </HStack>

              <Button variant="ghost" size="sm" label={t('common.close')} onClick={onClose} />
            </HStack>
          </LayoutFooter>
        }
      >
        <LayoutContent padding={5}>
          {orders.length === 0 ? (
            <EmptyState
              icon={<Icon icon={Inbox} size="lg" color="secondary" />}
              title={t('counsel.noRecentOrders')}
              description={t('history.emptyDesc')}
            />
          ) : filteredOrders.length === 0 ? (
            <EmptyState
              icon={<Icon icon={Search} size="lg" color="secondary" />}
              title={t('history.emptyTitle')}
              description={t('counsel.orderPickerEmptyFiltered')}
            />
          ) : (
            <VStack gap={3} width="100%">
              {filteredOrders.map((txn) => {
                const st = normalizeStatus(txn.status);
                const isPaid = st === 'PAID';
                const isPending = st === 'PENDING';
                const statusLabel = isPaid
                  ? t('counsel.orderStatusPaid')
                  : isPending
                    ? t('counsel.orderStatusPending')
                    : t('counsel.orderStatusCancelled');
                const isAlreadyAttached = attachedSet.has(String(txn.orderCode));

                return (
                  <Card key={txn.orderCode} variant="muted" padding={3} width="100%">
                    <HStack hAlign="between" vAlign="center" wrap="wrap" gap={3} width="100%">
                      <VStack gap={1}>
                        <HStack gap={2} vAlign="center" wrap="wrap">
                          <Text type="code" size="base" weight="semibold" hasTabularNumbers>
                            {t('counsel.orderCardLabel', { orderCode: txn.orderCode })}
                          </Text>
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
                        <Text type="supporting" size="sm" color="secondary" hasTabularNumbers>
                          {txn.amount.toLocaleString('vi-VN')} VND
                          {txn.gemsAmount > 0
                            ? ` · +${txn.gemsAmount.toLocaleString('en-US')} ${t('topup.gems')}`
                            : ''}
                          {txn.createdAt ? ` · ${formatTime(txn.createdAt)}` : ''}
                        </Text>
                      </VStack>

                      {isAlreadyAttached ? (
                        <Token
                          size="sm"
                          color="green"
                          icon={<Icon icon={Check} size="xsm" />}
                          label={t('counsel.orderPickerAttachedBadge')}
                        />
                      ) : (
                        <Button
                          variant="primary"
                          size="sm"
                          icon={<Icon icon={Receipt} size="xsm" />}
                          label={t('counsel.orderPickerAttachBtn')}
                          isDisabled={isAtLimit}
                          onClick={() => {
                            onSelectOrder(String(txn.orderCode));
                            onClose();
                          }}
                        />
                      )}
                    </HStack>
                  </Card>
                );
              })}
            </VStack>
          )}
        </LayoutContent>
      </Layout>
    </Dialog>
  );
};
