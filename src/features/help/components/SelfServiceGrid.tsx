import React from 'react';
import {
  Bug,
  ShieldAlert,
  RefreshCw,
  UserCog,
  ChevronRight,
  Lock,
  type LucideIcon,
} from 'lucide-react';
import { Card } from '@astryxdesign/core/Card';
import { Grid } from '@astryxdesign/core/Grid';
import { Heading } from '@astryxdesign/core/Heading';
import { Icon } from '@astryxdesign/core/Icon';
import { HStack, VStack } from '@astryxdesign/core/Layout';
import { Text } from '@astryxdesign/core/Text';
import type { SelfServiceActionId } from '../../../data/helpCenterData';
import { useTranslation } from '../../../core/i18n';

interface SelfServiceGridProps {
  isLoggedIn: boolean;
  onSelectAction: (action: SelfServiceActionId) => void;
}

interface ActionCardMeta {
  id: SelfServiceActionId;
  icon: LucideIcon;
  toneClass: string;
  titleKey:
    | 'helpCenter.actionFeedbackTitle'
    | 'helpCenter.actionReportTitle'
    | 'helpCenter.actionOrderSyncTitle'
    | 'helpCenter.actionAccountTitle';
  descKey:
    | 'helpCenter.actionFeedbackDesc'
    | 'helpCenter.actionReportDesc'
    | 'helpCenter.actionOrderSyncDesc'
    | 'helpCenter.actionAccountDesc';
}

const ACTION_CARDS: ActionCardMeta[] = [
  {
    id: 'feedback',
    icon: Bug,
    toneClass: 'helpActionBadgeAccent',
    titleKey: 'helpCenter.actionFeedbackTitle',
    descKey: 'helpCenter.actionFeedbackDesc',
  },
  {
    id: 'report-player',
    icon: ShieldAlert,
    toneClass: 'helpActionBadgeWarning',
    titleKey: 'helpCenter.actionReportTitle',
    descKey: 'helpCenter.actionReportDesc',
  },
  {
    id: 'order-sync',
    icon: RefreshCw,
    toneClass: 'helpActionBadgePositive',
    titleKey: 'helpCenter.actionOrderSyncTitle',
    descKey: 'helpCenter.actionOrderSyncDesc',
  },
  {
    id: 'account',
    icon: UserCog,
    toneClass: 'helpActionBadgeInfo',
    titleKey: 'helpCenter.actionAccountTitle',
    descKey: 'helpCenter.actionAccountDesc',
  },
];

export const SelfServiceGrid: React.FC<SelfServiceGridProps> = ({
  isLoggedIn,
  onSelectAction,
}) => {
  const { t } = useTranslation();

  return (
    <Card padding={5} elevation="low">
      <VStack gap={4} width="100%">
        <VStack gap={1}>
          <Heading level={2} weight="bold">
            {t('helpCenter.selfServiceTitle')}
          </Heading>
          <Text type="supporting" size="base" color="secondary" display="block">
            {t('helpCenter.selfServiceSubtitle')}
          </Text>
        </VStack>

        <Grid columns={{ minWidth: 250, max: 2, repeat: 'fit' }} gap={3} width="100%">
          {ACTION_CARDS.map((card) => (
            <button
              key={card.id}
              type="button"
              className="helpSelfServiceBtn"
              onClick={() => onSelectAction(card.id)}
            >
              <HStack gap={3} vAlign="center" hAlign="between" width="100%">
                <HStack gap={3} vAlign="center">
                  <VStack
                    hAlign="center"
                    vAlign="center"
                    className={`helpActionBadge ${card.toneClass}`}
                  >
                    <Icon icon={card.icon} size="md" />
                  </VStack>
                  <VStack gap={0.5} hAlign="start">
                    <HStack gap={1.5} vAlign="center">
                      <Text weight="bold" size="base" color="primary">
                        {t(card.titleKey)}
                      </Text>
                      {!isLoggedIn && <Icon icon={Lock} size="xsm" color="secondary" />}
                    </HStack>
                    <Text type="supporting" size="sm" color="secondary" display="block">
                      {t(card.descKey)}
                    </Text>
                  </VStack>
                </HStack>
                <Icon icon={ChevronRight} size="sm" color="secondary" />
              </HStack>
            </button>
          ))}
        </Grid>
      </VStack>
    </Card>
  );
};
