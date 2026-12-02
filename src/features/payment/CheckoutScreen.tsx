import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  QrCode,
  ShieldCheck,
  Lock,
  Gem,
  AlertCircle,
  Swords,
  Shield,
  Sparkles,
  CheckCircle2,
  ChevronRight,
  FileText,
} from 'lucide-react';
import { Avatar } from '@astryxdesign/core/Avatar';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Center } from '@astryxdesign/core/Center';
import { CheckboxInput } from '@astryxdesign/core/CheckboxInput';
import { Divider } from '@astryxdesign/core/Divider';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Grid } from '@astryxdesign/core/Grid';
import { Heading } from '@astryxdesign/core/Heading';
import { Icon } from '@astryxdesign/core/Icon';
import { HStack, VStack } from '@astryxdesign/core/Stack';
import { MetadataList, MetadataListItem } from '@astryxdesign/core/MetadataList';
import { StatusDot } from '@astryxdesign/core/StatusDot';
import { Text } from '@astryxdesign/core/Text';
import { Token } from '@astryxdesign/core/Token';
import { LayoutWrapper } from '../../components/LayoutWrapper/LayoutWrapper';
import { GemArt } from '../../components/GameIcons/GemArt';
import { useAuthStore } from '../../store/authStore';
import { useLegalModalStore } from '../../store/legalModalStore';
import {
  getX2FirstTopUpState,
  readLastCheckoutPack,
  saveLastCheckoutPack,
  usePortalDataStore,
  type TopUpPack,
} from '../../store/portalDataStore';
import { apiClient } from '../../core/network/apiClient';
import { useTranslation } from '../../core/i18n';

export const CheckoutScreen: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const statePack = (location.state as { pack?: TopUpPack } | null)?.pack;
  const pack = statePack ?? readLastCheckoutPack();
  const { t, isVietnamese } = useTranslation();

  const { isLoggedIn, username, playerId } = useAuthStore();
  const {
    packs,
    history,
    historyLoaded,
    eventsOverview,
    eventsLoaded,
    fetchHistory,
    fetchEvents,
  } = usePortalDataStore();
  const openLegal = useLegalModalStore((s) => s.openLegal);
  const [isLoading, setIsLoading] = useState(false);
  const [hasAcceptedTerms, setHasAcceptedTerms] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoggedIn) return;
    if (!eventsLoaded) {
      fetchEvents();
    }
    if (!historyLoaded) {
      fetchHistory();
    }
  }, [isLoggedIn, eventsLoaded, historyLoaded, fetchEvents, fetchHistory]);

  const x2State = useMemo(
    () => getX2FirstTopUpState(eventsOverview, packs, history),
    [eventsOverview, packs, history]
  );
  const canEvaluateX2 = x2State.isBackendPerPackSynced || historyLoaded;

  if (!pack) {
    return (
      <LayoutWrapper>
        <Center minHeight="60vh">
          <EmptyState
            icon={<Icon icon={AlertCircle} size="lg" color="accent" />}
            title={t('checkout.noPackTitle')}
            description={t('checkout.noPackDesc')}
            actions={
              <Button
                variant="primary"
                label={t('common.backToTreasury')}
                onClick={() => navigate('/profile/topup')}
              />
            }
          />
        </Center>
      </LayoutWrapper>
    );
  }

  const formatPrice = (price: number) => `${price.toLocaleString('vi-VN')} VND`;

  const unitList = pack.unitNames || pack.resolvedUnitNames || [];
  const weaponList = pack.weaponNames || pack.resolvedWeaponNames || [];
  const trinketList = pack.trinketNames || pack.resolvedTrinketNames || [];
  const totalInclusions = unitList.length + weaponList.length + trinketList.length;
  const hasInclusions = totalInclusions > 0;
  const isX2Applicable = Boolean(
    isLoggedIn && canEvaluateX2 && x2State.isPackEligible(pack)
  );
  const isX2AlreadyUsedForPack = Boolean(
    isLoggedIn && canEvaluateX2 && x2State.isPackUsed(pack)
  );
  const totalGemsExpected = isX2Applicable ? pack.gemsAmount * 2 : pack.gemsAmount;

  const handlePay = async () => {
    if (!hasAcceptedTerms) {
      setErrorMessage(t('checkout.consentRequiredHint'));
      return;
    }
    setIsLoading(true);
    setErrorMessage(null);
    saveLastCheckoutPack(pack);

    try {
      const response = await apiClient.post('/api/payment/create-order', {
        packId: pack.id,
        returnUrl: `${window.location.origin}/payment/success`,
        cancelUrl: `${window.location.origin}/payment/cancel`,
        ReturnUrl: `${window.location.origin}/payment/success`,
        CancelUrl: `${window.location.origin}/payment/cancel`,
      });

      if (response.data && response.data.checkoutUrl) {
        window.location.href = response.data.checkoutUrl;
      } else {
        setErrorMessage(t('checkout.checkoutLinkError'));
        setIsLoading(false);
      }
    } catch (error: unknown) {
      const axiosErr = error as { response?: { data?: { message?: string } } };
      console.error('Checkout error:', error);
      setErrorMessage(
        axiosErr?.response?.data?.message || t('checkout.checkoutGenericError')
      );
      setIsLoading(false);
    }
  };

  return (
    <LayoutWrapper>
      <VStack gap={5}>
        <HStack hAlign="between" vAlign="center" wrap="wrap" gap={3}>
          <Button
            variant="ghost"
            size="sm"
            icon={<Icon icon={ArrowLeft} size="sm" />}
            label={t('common.backToTreasury')}
            onClick={() => navigate('/profile/topup')}
          />
          <HStack gap={2} vAlign="center">
            <Icon icon={Lock} size="xsm" color="secondary" />
            <Text type="supporting" size="sm" color="secondary">
              {t('checkout.secureSsl')}
            </Text>
          </HStack>
        </HStack>

        {/* 3-Step Checkout Progress Bar */}
        <Card variant="muted" padding={3} className="checkoutStepperCard">
          <HStack hAlign="center" vAlign="center" gap={3} wrap="wrap" width="100%">
            <HStack gap={1.5} vAlign="center">
              <Icon icon={CheckCircle2} size="sm" color="success" />
              <Text size="sm" weight="medium" color="secondary">
                {t('checkout.stepperSelectPack')}
              </Text>
            </HStack>
            <Icon icon={ChevronRight} size="xsm" color="disabled" />
            <Token
              color="yellow"
              size="md"
              label={t('checkout.stepperConfirmPay')}
            />
            <Icon icon={ChevronRight} size="xsm" color="disabled" />
            <Text size="sm" color="disabled">
              {t('checkout.stepperInstantDelivery')}
            </Text>
          </HStack>
        </Card>

        <Card padding={4} elevation="low">
          <HStack hAlign="between" vAlign="center" wrap="wrap" gap={3}>
            <HStack gap={3} vAlign="center">
              <Avatar
                src={`https://api.dicebear.com/7.x/adventurer/svg?seed=${username || 'Player'}`}
                name={username || t('common.player')}
                size="md"
              />
              <VStack gap={1}>
                <HStack gap={2} vAlign="center" wrap="wrap">
                  <Text weight="semibold">{username || t('common.player')}</Text>
                  <Token label={t('topup.serverStatus')} size="sm" />
                </HStack>
                <Text type="supporting" size="sm" color="secondary">
                  {t('checkout.targetPlayerId')}: {playerId || t('common.currentAccount')}
                </Text>
              </VStack>
            </HStack>

            <HStack gap={2} vAlign="center">
              <StatusDot variant="success" label="Delivery destination confirmed" />
              <Text size="sm" weight="medium">
                {t('checkout.deliveryDestinationConfirmed')}
              </Text>
            </HStack>
          </HStack>
        </Card>

        <Grid gap={5} className="checkoutGrid">
          <VStack gap={5}>
            <Card padding={5} elevation="low">
              <VStack gap={4}>
                <HStack gap={2} vAlign="center">
                  <Token label={t('checkout.step1')} size="sm" />
                  <Heading level={3}>{t('checkout.orderItemDetails')}</Heading>
                </HStack>

                <Divider />

                <HStack gap={5} vAlign="center" wrap="wrap">
                  <Center width={96} height={96}>
                    <GemArt gemsAmount={pack.gemsAmount} size={80} />
                  </Center>

                  <VStack gap={2}>
                    <Heading level={4}>{pack.name}</Heading>

                    <HStack gap={2} vAlign="center" wrap="wrap">
                      <Icon icon={Gem} size="md" color="accent" />
                      <Text weight="semibold" size="lg" hasTabularNumbers>
                        {totalGemsExpected.toLocaleString('en-US')} {t('topup.gems')}
                      </Text>
                      {isX2Applicable && (
                        <Token
                          color="yellow"
                          size="sm"
                          icon={<Icon icon={Sparkles} size="xsm" />}
                          label={t('topup.x2BadgeLabel')}
                        />
                      )}
                    </HStack>

                    {isX2Applicable && (
                      <Text type="supporting" size="sm" color="secondary" hasTabularNumbers>
                        {pack.gemsAmount.toLocaleString('en-US')} +{' '}
                        {pack.gemsAmount.toLocaleString('en-US')} ({t('checkout.x2FirstTopUpBonus')})
                      </Text>
                    )}

                    {hasInclusions && (
                      <VStack gap={2}>
                        <Text type="supporting" size="sm" color="secondary">
                          {t('topup.includedPactItems')}
                        </Text>
                        <HStack gap={1.5} wrap="wrap">
                          {unitList.map((n, i) => (
                            <Token
                              key={`u-${i}`}
                              icon={<Icon icon={Swords} size="xsm" />}
                              label={`${t('checkout.heroPrefix')}: ${n}`}
                              size="sm"
                            />
                          ))}
                          {weaponList.map((n, i) => (
                            <Token
                              key={`w-${i}`}
                              icon={<Icon icon={Shield} size="xsm" />}
                              label={`${t('checkout.weaponPrefix')}: ${n}`}
                              size="sm"
                            />
                          ))}
                          {trinketList.map((n, i) => (
                            <Token
                              key={`t-${i}`}
                              icon={<Icon icon={Sparkles} size="xsm" />}
                              label={`${t('checkout.trinketPrefix')}: ${n}`}
                              size="sm"
                            />
                          ))}
                        </HStack>
                      </VStack>
                    )}
                  </VStack>
                </HStack>
              </VStack>
            </Card>

            <Card padding={5} elevation="low">
              <VStack gap={4}>
                <HStack gap={2} vAlign="center">
                  <Token label={t('checkout.step2')} size="sm" />
                  <Heading level={3}>{t('checkout.paymentGateway')}</Heading>
                </HStack>

                <Divider />

                <Banner
                  status="info"
                  title={t('checkout.payosBannerTitle')}
                  description={t('checkout.payosBannerDesc')}
                />

                {!isVietnamese && (
                  <Text type="supporting" size="sm" color="secondary">
                    {t('checkout.payosLocaleNotice')}
                  </Text>
                )}

                <MetadataList>
                  <MetadataListItem
                    label={t('checkout.provider')}
                    icon={<Icon icon={QrCode} size="xsm" />}
                  >
                    {t('checkout.providerName')}
                  </MetadataListItem>
                  <MetadataListItem label={t('checkout.supportedChannels')}>
                    <HStack gap={1.5} wrap="wrap">
                      <Token label="VietQR" size="sm" />
                      <Token label="Napas 247" size="sm" />
                      <Token label={t('checkout.bankingApps')} size="sm" />
                    </HStack>
                  </MetadataListItem>
                  <MetadataListItem label={t('checkout.gatewayFee')}>
                    {t('checkout.free')}
                  </MetadataListItem>
                </MetadataList>
              </VStack>
            </Card>
          </VStack>

          <Card padding={5} elevation="med" className="summaryCard">
            <VStack gap={4}>
              <Heading level={3}>{t('checkout.paymentSummary')}</Heading>

              <Divider />

              <MetadataList>
                <MetadataListItem label={t('checkout.packageLabel')}>{pack.name}</MetadataListItem>
                {isX2Applicable ? (
                  <>
                    <MetadataListItem label={t('checkout.baseGems')}>
                      <Text hasTabularNumbers>
                        {pack.gemsAmount.toLocaleString('en-US')} {t('topup.gems')}
                      </Text>
                    </MetadataListItem>
                    <MetadataListItem label={t('checkout.x2FirstTopUpBonus')}>
                      <HStack gap={1.5} vAlign="center">
                        <Text weight="semibold" hasTabularNumbers>
                          +{pack.gemsAmount.toLocaleString('en-US')} {t('topup.gems')}
                        </Text>
                        <Token color="yellow" size="sm" label="X2" />
                      </HStack>
                    </MetadataListItem>
                    <MetadataListItem label={t('checkout.totalGemsExpected')}>
                      <Text weight="bold" hasTabularNumbers>
                        {totalGemsExpected.toLocaleString('en-US')} {t('topup.gems')}
                      </Text>
                    </MetadataListItem>
                  </>
                ) : (
                  <MetadataListItem label={t('checkout.gemsGranted')}>
                    <Text hasTabularNumbers>
                      {pack.gemsAmount.toLocaleString('en-US')} {t('topup.gems')}
                    </Text>
                  </MetadataListItem>
                )}
                {hasInclusions && (
                  <MetadataListItem label={t('checkout.bonusItems')}>
                    {t('checkout.itemsIncluded', { count: totalInclusions })}
                  </MetadataListItem>
                )}
                <MetadataListItem label={t('checkout.gatewayFee')}>
                  {t('checkout.free')}
                </MetadataListItem>
              </MetadataList>

              {isX2Applicable && (
                <Banner
                  status="success"
                  title={t('checkout.x2CheckoutNoticeTitle')}
                  description={t('checkout.x2CheckoutNoticeDesc', {
                    bonus: pack.gemsAmount.toLocaleString('en-US'),
                    total: totalGemsExpected.toLocaleString('en-US'),
                  })}
                  collapsible={false}
                />
              )}

              {isX2AlreadyUsedForPack && (
                <Banner
                  status="info"
                  title={t('checkout.x2CheckoutUsedForPackTitle')}
                  description={t('checkout.x2CheckoutUsedForPackDesc')}
                  collapsible={false}
                />
              )}

              <Divider />

              <HStack hAlign="between" vAlign="center">
                <Text weight="medium" color="secondary">
                  {t('checkout.totalPrice')}
                </Text>
                <Heading level={3}>{formatPrice(pack.priceVnd)}</Heading>
              </HStack>

              {errorMessage && (
                <Banner
                  status="error"
                  title={t('checkout.checkoutErrorTitle')}
                  description={errorMessage}
                />
              )}

              <Banner
                status="info"
                title={t('checkout.virtualItemNoticeTitle')}
                description={t('checkout.virtualItemNoticeDesc')}
              />

              <VStack gap={2} width="100%">
                <CheckboxInput
                  label={t('checkout.consentCheckboxLabel')}
                  description={t('checkout.consentCheckboxDesc')}
                  value={hasAcceptedTerms}
                  onChange={(checked) => {
                    setHasAcceptedTerms(checked);
                    if (checked && errorMessage === t('checkout.consentRequiredHint')) {
                      setErrorMessage(null);
                    }
                  }}
                  size="sm"
                  isRequired
                  width="100%"
                />

                <HStack gap={1.5} vAlign="center" wrap="wrap">
                  <Text type="supporting" size="sm" color="secondary">
                    {t('checkout.termsNotice')}
                  </Text>
                  <Button
                    variant="ghost"
                    size="sm"
                    icon={<Icon icon={FileText} size="xsm" />}
                    label={t('legal.terms')}
                    onClick={() => openLegal('terms')}
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    icon={<Icon icon={Lock} size="xsm" />}
                    label={t('legal.privacy')}
                    onClick={() => openLegal('privacy')}
                  />
                </HStack>
              </VStack>

              <Button
                variant="primary"
                size="lg"
                width="fill"
                label={t('checkout.proceedToPay', { price: formatPrice(pack.priceVnd) })}
                onClick={handlePay}
                isLoading={isLoading}
                isDisabled={isLoading || !hasAcceptedTerms}
              />

              {!hasAcceptedTerms && (
                <Text type="supporting" size="sm" color="secondary">
                  {t('checkout.consentRequiredHint')}
                </Text>
              )}

              <HStack gap={2} vAlign="start">
                <Icon icon={ShieldCheck} size="sm" color="success" />
                <Text type="supporting" size="sm" color="secondary">
                  {t('checkout.deliveryGuarantee')}
                </Text>
              </HStack>
            </VStack>
          </Card>
        </Grid>
      </VStack>
    </LayoutWrapper>
  );
};
