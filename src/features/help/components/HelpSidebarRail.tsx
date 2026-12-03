import React, { useMemo } from 'react';
import {
  Copy,
  Gem,
  ScrollText,
  Download,
  FileText,
  Headphones,
  LogIn,
  ChevronRight,
  AlertTriangle,
  Activity,
} from 'lucide-react';
import { Avatar, AvatarStatusDot } from '@astryxdesign/core/Avatar';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Divider } from '@astryxdesign/core/Divider';
import { Grid } from '@astryxdesign/core/Grid';
import { Heading } from '@astryxdesign/core/Heading';
import { Icon } from '@astryxdesign/core/Icon';
import { IconButton } from '@astryxdesign/core/IconButton';
import { HStack, VStack } from '@astryxdesign/core/Layout';
import { StatusDot } from '@astryxdesign/core/StatusDot';
import { Text } from '@astryxdesign/core/Text';
import { Token } from '@astryxdesign/core/Token';
import { useToast } from '@astryxdesign/core/Toast';
import { useAuthStore } from '../../../store/authStore';
import { useLegalModalStore } from '../../../store/legalModalStore';
import { usePortalDataStore } from '../../../store/portalDataStore';
import { useSyncStore } from '../../../store/syncStore';
import { useTranslation } from '../../../core/i18n';
import type { TicketModalFilter } from './TicketProgressModal';

interface HelpSidebarRailProps {
  onSignIn: () => void;
  onNavigateRoute: (path: string, requiresAuth?: boolean) => void;
  onContactSupport: () => void;
  onOpenTickets: (filter: TicketModalFilter) => void;
}

export const HelpSidebarRail: React.FC<HelpSidebarRailProps> = ({
  onSignIn,
  onNavigateRoute,
  onContactSupport,
  onOpenTickets,
}) => {
  const { t } = useTranslation();
  const showToast = useToast();
  const { isLoggedIn, username, playerId } = useAuthStore();
  const { profile, history, systemConfig, gameVersion, ticketsOverview } = usePortalDataStore();
  const { unreadCount, hasUnreadCounsel, isRealTimeOnline } = useSyncStore();
  const openLegal = useLegalModalStore((s) => s.openLegal);

  const pendingOrdersCount = useMemo(
    () =>
      history.filter((txn) => (txn.status || '').trim().toUpperCase() === 'PENDING').length,
    [history]
  );

  const displayName = profile?.username || username || t('common.player');
  const displayUid = playerId
    ? playerId.length > 10
      ? `${playerId.slice(0, 4)}…${playerId.slice(-6).toUpperCase()}`
      : playerId
    : '';

  const handleCopyUid = () => {
    if (!playerId) return;
    navigator.clipboard.writeText(playerId);
    showToast({
      body: t('common.uidCopiedToast', { id: playerId }),
      type: 'info',
      uniqueID: 'pactkeeper-help-copy-uid',
      collisionBehavior: 'overwrite',
    });
  };

  const handleDownloadClient = () => {
    const url = gameVersion?.downloadUrl?.trim();
    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
      return;
    }
    showToast({
      body: t('helpCenter.ecoDownloadUnavailable'),
      type: 'info',
      uniqueID: 'pactkeeper-download-unavailable',
      collisionBehavior: 'overwrite',
    });
  };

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

  return (
    <VStack gap={4} className="helpSidebarRail" width="100%">
      {/* 1. Player Identity Card */}
      <Card padding={5} elevation="low">
        {isLoggedIn ? (
          <VStack gap={3} hAlign="center" width="100%">
            <Avatar
              size="lg"
              name={displayName}
              src={`https://api.dicebear.com/7.x/adventurer/svg?seed=${displayName}`}
              status={
                <AvatarStatusDot
                  variant={isRealTimeOnline ? 'success' : 'neutral'}
                  label={isRealTimeOnline ? 'Online' : 'Syncing'}
                />
              }
            />

            <VStack gap={1} hAlign="center" width="100%">
              <Heading level={3} weight="bold">
                {displayName}
              </Heading>
              {playerId && (
                <HStack gap={1} vAlign="center" hAlign="center">
                  <Text type="supporting" size="sm" color="secondary" hasTabularNumbers>
                    {t('helpCenter.sidebarUidLabel')}: {displayUid}
                  </Text>
                  <IconButton
                    variant="ghost"
                    size="sm"
                    label={t('common.copy')}
                    tooltip={t('menu.copyUidDesc')}
                    icon={<Icon icon={Copy} size="xsm" />}
                    onClick={handleCopyUid}
                  />
                </HStack>
              )}
            </VStack>

            {profile && (
              <HStack gap={2} hAlign="center" wrap="wrap">
                <Token
                  label={t('helpCenter.sidebarLevelLabel', { level: profile.level })}
                  size="sm"
                />
                <Token
                  icon={<Icon icon={Gem} size="xsm" />}
                  label={t('helpCenter.sidebarGemsLabel', {
                    gems: profile.gems.toLocaleString('en-US'),
                  })}
                  size="sm"
                  color="yellow"
                />
              </HStack>
            )}
          </VStack>
        ) : (
          <VStack gap={3} hAlign="center" width="100%">
            <Avatar size="lg" name="Pactkeeper" src="/logo.png" />
            <VStack gap={1} hAlign="center">
              <Heading level={3} weight="bold">
                {t('helpCenter.sidebarGuestTitle')}
              </Heading>
              <Text type="supporting" size="sm" color="secondary" display="block">
                {t('helpCenter.sidebarGuestDesc')}
              </Text>
            </VStack>
            <Button
              variant="primary"
              size="md"
              width="100%"
              icon={<Icon icon={LogIn} size="sm" />}
              label={t('common.signIn')}
              onClick={onSignIn}
            />
          </VStack>
        )}
      </Card>

      {/* 2. Service Progress & Live Server Status */}
      <Card padding={4} elevation="low">
        <VStack gap={4} width="100%">
          <HStack hAlign="between" vAlign="center" width="100%">
            <Heading level={4} weight="bold">
              {t('helpCenter.progressTitle')}
            </Heading>
            <Button
              variant="ghost"
              size="sm"
              label={t('helpCenter.progressViewHistory')}
              endContent={<Icon icon={ChevronRight} size="xsm" />}
              onClick={() => onOpenTickets('ALL')}
            />
          </HStack>

          <Grid columns={2} gap={3} width="100%">
            <button
              type="button"
              className="helpMetricTile"
              onClick={() => onOpenTickets('ACTIVE')}
            >
              <VStack gap={1} hAlign="start" width="100%">
                <Text type="supporting" size="sm" color="secondary">
                  {t('helpCenter.progressInProgress')}
                </Text>
                <Heading level={2} weight="bold">
                  {isLoggedIn ? (ticketsOverview?.activeCount ?? 0) : '—'}
                </Heading>
              </VStack>
            </button>

            <button
              type="button"
              className="helpMetricTile"
              onClick={() => onOpenTickets('WAITING_RATING')}
            >
              <VStack gap={1} hAlign="start" width="100%">
                <Text type="supporting" size="sm" color="secondary">
                  {t('helpCenter.progressWaitingRating')}
                </Text>
                <Heading level={2} weight="bold">
                  {isLoggedIn ? (ticketsOverview?.waitingRatingCount ?? 0) : '—'}
                </Heading>
              </VStack>
            </button>
          </Grid>

          {isLoggedIn && (
            <VStack gap={2} width="100%">
              <HStack gap={2} vAlign="center" wrap="wrap">
                <Button
                  variant="ghost"
                  size="sm"
                  label={`${t('helpCenter.progressPendingOrders')}: ${pendingOrdersCount}`}
                  onClick={() => onNavigateRoute('/profile/history', true)}
                />
                <Button
                  variant="ghost"
                  size="sm"
                  label={`${t('helpCenter.progressUnreadNotices')}: ${unreadCount}`}
                  onClick={() => onNavigateRoute('/profile/missives', true)}
                />
              </HStack>

              <HStack gap={2} vAlign="center">
                <StatusDot
                  variant={hasUnreadCounsel ? 'warning' : 'success'}
                  isPulsing={hasUnreadCounsel}
                  label={
                    hasUnreadCounsel
                      ? t('helpCenter.progressCounselActive')
                      : t('helpCenter.progressCounselIdle')
                  }
                />
                <Text type="supporting" size="sm" color="secondary">
                  {hasUnreadCounsel
                    ? t('helpCenter.progressCounselActive')
                    : t('helpCenter.progressCounselIdle')}
                </Text>
              </HStack>
            </VStack>
          )}

          <Divider />

          {/* Live Server Status from GET /api/system/config */}
          <VStack gap={3} width="100%">
            <HStack hAlign="between" vAlign="center" width="100%">
              <HStack gap={1.5} vAlign="center">
                <Icon icon={Activity} size="sm" color="accent" />
                <Text weight="semibold" size="sm">
                  {t('helpCenter.serverStatusTitle')}
                </Text>
              </HStack>
              <Token
                label={
                  serviceFlags.maintenance
                    ? t('helpCenter.serverStatusMaintenance')
                    : t('helpCenter.serverStatusOnline')
                }
                size="sm"
                color={serviceFlags.maintenance ? 'orange' : 'green'}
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

            <VStack gap={1.5} width="100%">
              {serviceFlags.items.map((svc) => (
                <HStack key={svc.key} hAlign="between" vAlign="center" width="100%">
                  <Text type="supporting" size="sm" color="secondary">
                    {svc.label}
                  </Text>
                  <HStack gap={1.5} vAlign="center">
                    <StatusDot
                      variant={svc.enabled ? 'success' : 'warning'}
                      label={
                        svc.enabled
                          ? t('helpCenter.serverStatusOnline')
                          : t('helpCenter.serverStatusPaused')
                      }
                    />
                    <Text type="supporting" size="sm" color="primary" weight="medium">
                      {svc.enabled
                        ? t('helpCenter.serverStatusOnline')
                        : t('helpCenter.serverStatusPaused')}
                    </Text>
                  </HStack>
                </HStack>
              ))}
            </VStack>

            {gameVersion?.latestVersion && (
              <Text type="supporting" size="sm" color="secondary">
                {t('helpCenter.clientVersionLabel', { version: gameVersion.latestVersion })}
              </Text>
            )}
          </VStack>
        </VStack>
      </Card>

      {/* 3. Contact Support Card */}
      <Card padding={4} elevation="low">
        <VStack gap={3} width="100%">
          <Heading level={4} weight="bold">
            {t('helpCenter.contactTitle')}
          </Heading>
          <Text type="supporting" size="sm" color="secondary" display="block">
            {t('helpCenter.contactDesc')}
          </Text>
          <Button
            variant="primary"
            size="md"
            width="100%"
            icon={<Icon icon={Headphones} size="sm" />}
            label={t('helpCenter.contactCta')}
            onClick={onContactSupport}
          />
          <Text type="supporting" size="sm" color="secondary" display="block">
            {t('helpCenter.contactSla')}
          </Text>
        </VStack>
      </Card>

      {/* 4. Pactkeeper Ecosystem Quick Links */}
      <Card padding={4} elevation="low">
        <VStack gap={3} width="100%">
          <Heading level={4} weight="bold">
            {t('helpCenter.ecosystemTitle')}
          </Heading>
          <Grid columns={2} gap={3} width="100%">
            <button
              type="button"
              className="helpEcoTile"
              onClick={() => onNavigateRoute('/profile/topup', false)}
            >
              <VStack gap={1.5} hAlign="center">
                <Icon icon={Gem} size="md" color="accent" />
                <Text size="sm" weight="semibold">
                  {t('helpCenter.ecoTopUp')}
                </Text>
              </VStack>
            </button>

            <button
              type="button"
              className="helpEcoTile"
              onClick={() => onNavigateRoute('/profile/history', true)}
            >
              <VStack gap={1.5} hAlign="center">
                <Icon icon={ScrollText} size="md" color="accent" />
                <Text size="sm" weight="semibold">
                  {t('helpCenter.ecoHistory')}
                </Text>
              </VStack>
            </button>

            <button type="button" className="helpEcoTile" onClick={handleDownloadClient}>
              <VStack gap={1.5} hAlign="center">
                <Icon icon={Download} size="md" color="accent" />
                <Text size="sm" weight="semibold">
                  {t('helpCenter.ecoDownload')}
                </Text>
              </VStack>
            </button>

            <button
              type="button"
              className="helpEcoTile"
              onClick={() => openLegal('terms')}
            >
              <VStack gap={1.5} hAlign="center">
                <Icon icon={FileText} size="md" color="accent" />
                <Text size="sm" weight="semibold">
                  {t('helpCenter.ecoPolicies')}
                </Text>
              </VStack>
            </button>
          </Grid>
        </VStack>
      </Card>
    </VStack>
  );
};
