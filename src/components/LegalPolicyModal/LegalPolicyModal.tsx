import React, { useEffect, useMemo } from 'react';
import { ArrowRight, FileText, Lock, ShieldAlert, ShieldCheck } from 'lucide-react';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog';
import { Divider } from '@astryxdesign/core/Divider';
import { Grid } from '@astryxdesign/core/Grid';
import { Heading } from '@astryxdesign/core/Heading';
import { Icon } from '@astryxdesign/core/Icon';
import {
  HStack,
  Layout,
  LayoutContent,
  LayoutFooter,
  VStack,
} from '@astryxdesign/core/Layout';
import { MetadataList, MetadataListItem } from '@astryxdesign/core/MetadataList';
import { Tab, TabList } from '@astryxdesign/core/TabList';
import { Text } from '@astryxdesign/core/Text';
import { Token, type TokenColor } from '@astryxdesign/core/Token';
import {
  getLegalDocuments,
  LEGAL_DOC_ORDER,
  type EnforcementSeverity,
  type LegalDocId,
} from '../../data/legalPolicies';
import { useLegalModalStore } from '../../store/legalModalStore';
import { useTranslation } from '../../core/i18n';

const DOC_ICONS: Record<LegalDocId, typeof FileText> = {
  terms: FileText,
  privacy: Lock,
  'fair-play': ShieldCheck,
};

function getSeverityTokenColor(severity: EnforcementSeverity): TokenColor {
  switch (severity) {
    case 'warning':
      return 'yellow';
    case 'suspension':
      return 'orange';
    case 'ban':
      return 'red';
    case 'competitive':
      return 'purple';
  }
}

export const LegalPolicyModal: React.FC = () => {
  const { activeDoc, openLegal, closeLegal, syncFromHash } = useLegalModalStore();
  const { t, language, isVietnamese } = useTranslation();

  const documents = useMemo(() => getLegalDocuments(), []);

  useEffect(() => {
    const onHashChange = () => {
      syncFromHash(window.location.hash);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [syncFromHash]);

  const currentDocId: LegalDocId = activeDoc ?? 'terms';
  const doc = documents[currentDocId][language];
  const HeaderIcon = DOC_ICONS[currentDocId];

  return (
    <Dialog
      isOpen={Boolean(activeDoc)}
      onOpenChange={(open) => {
        if (!open) {
          closeLegal();
        }
      }}
      width={780}
      purpose="info"
    >
      <Layout
        height="fill"
        defaultHasDividers={false}
        header={
          <VStack gap={0} width="100%">
            <DialogHeader
              title={doc.title}
              subtitle={doc.subtitle}
              startContent={<Icon icon={HeaderIcon} color="accent" size="md" />}
              onOpenChange={(open) => {
                if (!open) {
                  closeLegal();
                }
              }}
              hasDivider={false}
            />
            <VStack paddingInline={5} paddingBlockEnd={1} width="100%">
              <TabList
                value={currentDocId}
                onChange={(val) => openLegal(val as LegalDocId)}
                hasDivider
              >
                {LEGAL_DOC_ORDER.map((docId) => {
                  const TabIcon = DOC_ICONS[docId];
                  return (
                    <Tab
                      key={docId}
                      value={docId}
                      label={documents[docId][language].shortTitle}
                      icon={<Icon icon={TabIcon} size="xsm" />}
                    />
                  );
                })}
              </TabList>
            </VStack>
          </VStack>
        }
        content={
          <LayoutContent isScrollable>
            <VStack gap={4} width="100%">
              <Card variant="muted" padding={3} width="100%">
                <MetadataList>
                  <MetadataListItem label={t('legal.operatorLabel')}>
                    {doc.operator}
                  </MetadataListItem>
                  <MetadataListItem label={t('legal.effectiveLabel')}>
                    {doc.effectiveDate}
                  </MetadataListItem>
                  <MetadataListItem label={t('legal.scopeLabel')}>
                    {doc.scope}
                  </MetadataListItem>
                </MetadataList>
              </Card>

              {doc.sections.map((section) => (
                <Card
                  key={`${currentDocId}-${section.id}`}
                  variant={section.highlight ? 'default' : 'muted'}
                  elevation={section.highlight ? 'low' : undefined}
                  padding={4}
                  width="100%"
                >
                  <VStack gap={3} width="100%">
                    <HStack hAlign="between" vAlign="center" gap={2} wrap="wrap" width="100%">
                      <Heading level={4}>{section.title}</Heading>
                      {section.highlight && (
                        <Token
                          color="yellow"
                          size="sm"
                          label={isVietnamese ? 'Trọng tâm' : 'Core'}
                        />
                      )}
                    </HStack>

                    {section.lead && (
                      <Text type="body" weight="semibold" color="primary" display="block">
                        {section.lead}
                      </Text>
                    )}

                    {section.paragraphs?.map((para) => (
                      <Text
                        key={para}
                        type="body"
                        size="base"
                        color="secondary"
                        display="block"
                      >
                        {para}
                      </Text>
                    ))}

                    {section.bullets && (
                      <VStack gap={1.5} width="100%">
                        {section.bullets.map((bullet) => (
                          <Text
                            key={bullet}
                            type="body"
                            size="base"
                            color="secondary"
                            display="block"
                          >
                            • {bullet}
                          </Text>
                        ))}
                      </VStack>
                    )}

                    {section.dataGroups && (
                      <Grid
                        columns={{ minWidth: 260, max: 2, repeat: 'fit' }}
                        gap={3}
                        width="100%"
                      >
                        {section.dataGroups.map((group) => (
                          <Card key={group.heading} variant="muted" padding={3} width="100%">
                            <VStack gap={2} width="100%">
                              <Text type="label" weight="semibold" color="primary" display="block">
                                {group.heading}
                              </Text>
                              <VStack gap={1} width="100%">
                                {group.bullets.map((item) => (
                                  <Text
                                    key={item}
                                    type="supporting"
                                    size="base"
                                    color="secondary"
                                    display="block"
                                  >
                                    • {item}
                                  </Text>
                                ))}
                              </VStack>
                              {group.note && (
                                <Banner
                                  status="info"
                                  title={isVietnamese ? 'Bảo mật thanh toán' : 'Payment Security'}
                                  description={group.note}
                                />
                              )}
                            </VStack>
                          </Card>
                        ))}
                      </Grid>
                    )}

                    {section.namedItems && (
                      <Grid
                        columns={{ minWidth: 260, max: 2, repeat: 'fit' }}
                        gap={3}
                        width="100%"
                      >
                        {section.namedItems.map((item) => (
                          <Card key={item.name} variant="muted" padding={3} width="100%">
                            <VStack gap={1} width="100%">
                              <HStack gap={1.5} vAlign="center">
                                <Icon icon={ShieldAlert} size="xsm" color="accent" />
                                <Text weight="semibold" color="primary">
                                  {item.name}
                                </Text>
                              </HStack>
                              <Text
                                type="supporting"
                                size="base"
                                color="secondary"
                                display="block"
                              >
                                {item.desc}
                              </Text>
                            </VStack>
                          </Card>
                        ))}
                      </Grid>
                    )}

                    {section.enforcementRows && (
                      <VStack gap={2} width="100%">
                        {section.enforcementRows.map((row) => (
                          <Card key={row.violation} variant="muted" padding={3} width="100%">
                            <HStack
                              hAlign="between"
                              vAlign="center"
                              gap={3}
                              wrap="wrap"
                              width="100%"
                            >
                              <Token
                                color={getSeverityTokenColor(row.severity)}
                                size="md"
                                label={row.violation}
                              />
                              <HStack gap={1.5} vAlign="center">
                                <Icon icon={ArrowRight} size="xsm" color="secondary" />
                                <Text weight="medium" color="primary">
                                  {row.action}
                                </Text>
                              </HStack>
                            </HStack>
                          </Card>
                        ))}
                      </VStack>
                    )}

                    {section.closing && (
                      <>
                        <Divider />
                        <Text type="body" size="base" weight="medium" color="primary" display="block">
                          {section.closing}
                        </Text>
                      </>
                    )}
                  </VStack>
                </Card>
              ))}
            </VStack>
          </LayoutContent>
        }
        footer={
          <LayoutFooter hasDivider>
            <HStack hAlign="between" vAlign="center" gap={3} wrap="wrap" width="100%">
              <HStack gap={2} vAlign="center" wrap="wrap">
                <Token label="12+" size="sm" color="gray" />
                <Text type="supporting" size="sm" color="secondary">
                  {t('common.healthNotice')}
                </Text>
              </HStack>
              <Button label={t('common.close')} variant="secondary" onClick={closeLegal} />
            </HStack>
          </LayoutFooter>
        }
      />
    </Dialog>
  );
};
