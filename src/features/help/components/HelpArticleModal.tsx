import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Info,
  MessageSquare,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog';
import { Divider } from '@astryxdesign/core/Divider';
import { Heading } from '@astryxdesign/core/Heading';
import { Icon } from '@astryxdesign/core/Icon';
import {
  HStack,
  Layout,
  LayoutContent,
  LayoutFooter,
  VStack,
} from '@astryxdesign/core/Layout';
import { Text } from '@astryxdesign/core/Text';
import { Token } from '@astryxdesign/core/Token';
import {
  HELP_CATEGORIES,
  type HelpArticle,
  type HelpArticleCta,
} from '../../../data/helpCenterData';
import { useTranslation } from '../../../core/i18n';

interface HelpArticleModalProps {
  article: HelpArticle | null;
  onClose: () => void;
  onExecuteCta: (cta: HelpArticleCta) => void;
  onAskGmAboutArticle: (article: HelpArticle) => void;
}

export const HelpArticleModal: React.FC<HelpArticleModalProps> = ({
  article,
  onClose,
  onExecuteCta,
  onAskGmAboutArticle,
}) => {
  const { t, language } = useTranslation();
  const [helpfulVote, setHelpfulVote] = useState<'yes' | 'no' | null>(null);

  useEffect(() => {
    setHelpfulVote(null);
  }, [article?.id]);

  if (!article) return null;

  const category = HELP_CATEGORIES.find((c) => c.id === article.categoryId);

  return (
    <Dialog
      isOpen={Boolean(article)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      width={720}
      purpose="info"
    >
      <Layout
        height="fill"
        defaultHasDividers={false}
        header={
          <DialogHeader
            title={article.title[language]}
            subtitle={category?.title[language]}
            startContent={<Icon icon={BookOpen} color="accent" size="md" />}
            onOpenChange={(open) => {
              if (!open) onClose();
            }}
          />
        }
        footer={
          <LayoutFooter>
            <HStack
              hAlign="between"
              vAlign="center"
              wrap="wrap"
              gap={2}
              paddingInline={5}
              paddingBlock={3}
              width="100%"
            >
              <Button
                variant="secondary"
                size="sm"
                icon={<Icon icon={MessageSquare} size="xsm" />}
                label={t('helpCenter.articleAskGm')}
                onClick={() => onAskGmAboutArticle(article)}
              />
              <HStack gap={2} vAlign="center">
                {article.cta && (
                  <Button
                    variant="primary"
                    size="sm"
                    label={article.cta.label[language]}
                    endContent={<Icon icon={ArrowRight} size="xsm" />}
                    onClick={() => onExecuteCta(article.cta!)}
                  />
                )}
                <Button variant="ghost" size="sm" label={t('common.close')} onClick={onClose} />
              </HStack>
            </HStack>
          </LayoutFooter>
        }
      >
        <LayoutContent padding={5}>
          <VStack gap={4} width="100%">
            <HStack gap={2} vAlign="center" wrap="wrap">
              {category && <Token label={category.title[language]} size="sm" />}
              {article.isHot && (
                <Token label={t('helpCenter.hotTag')} size="sm" color="yellow" />
              )}
            </HStack>

            <Text type="body" size="lg" color="primary" display="block">
              {article.summary[language]}
            </Text>

            <Divider />

            <VStack gap={3} width="100%">
              <Heading level={4} weight="bold">
                {t('helpCenter.articleStepsTitle')}
              </Heading>

              <VStack gap={3} width="100%">
                {article.steps[language].map((step, index) => (
                  <HStack key={index} gap={3} vAlign="start" width="100%">
                    <VStack hAlign="center" vAlign="center" className="helpStepNumber">
                      <Text size="sm" weight="bold" color="accent" hasTabularNumbers>
                        {index + 1}
                      </Text>
                    </VStack>
                    <Text type="body" size="base" color="primary" display="block">
                      {step}
                    </Text>
                  </HStack>
                ))}
              </VStack>
            </VStack>

            {article.note && (
              <Banner
                status="info"
                icon={<Icon icon={Info} size="sm" />}
                title={article.note[language]}
              />
            )}

            <Divider />

            <Card variant="muted" padding={4} width="100%">
              <VStack gap={3} width="100%">
                <HStack hAlign="between" vAlign="center" wrap="wrap" gap={2} width="100%">
                  <Text weight="semibold" size="base">
                    {t('helpCenter.articleHelpfulQuestion')}
                  </Text>
                  <HStack gap={2} vAlign="center">
                    <Button
                      variant={helpfulVote === 'yes' ? 'primary' : 'secondary'}
                      size="sm"
                      icon={<Icon icon={ThumbsUp} size="xsm" />}
                      label={t('helpCenter.articleHelpfulYes')}
                      onClick={() => setHelpfulVote('yes')}
                    />
                    <Button
                      variant={helpfulVote === 'no' ? 'primary' : 'secondary'}
                      size="sm"
                      icon={<Icon icon={ThumbsDown} size="xsm" />}
                      label={t('helpCenter.articleHelpfulNo')}
                      onClick={() => setHelpfulVote('no')}
                    />
                  </HStack>
                </HStack>

                {helpfulVote === 'yes' && (
                  <HStack gap={2} vAlign="center">
                    <Icon icon={CheckCircle2} size="sm" color="success" />
                    <Text type="supporting" size="sm" color="secondary">
                      {t('helpCenter.articleHelpfulThanks')}
                    </Text>
                  </HStack>
                )}

                {helpfulVote === 'no' && (
                  <HStack hAlign="between" vAlign="center" wrap="wrap" gap={2} width="100%">
                    <Text type="supporting" size="sm" color="secondary">
                      {t('helpCenter.articleHelpfulEscalate')}
                    </Text>
                    <Button
                      variant="primary"
                      size="sm"
                      icon={<Icon icon={MessageSquare} size="xsm" />}
                      label={t('helpCenter.contactCta')}
                      onClick={() => onAskGmAboutArticle(article)}
                    />
                  </HStack>
                )}
              </VStack>
            </Card>
          </VStack>
        </LayoutContent>
      </Layout>
    </Dialog>
  );
};
