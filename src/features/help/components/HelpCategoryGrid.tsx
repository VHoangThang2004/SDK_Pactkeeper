import React, { useMemo } from 'react';
import {
  Search,
  UserCheck,
  CreditCard,
  Swords,
  Flame,
  FileText,
  ChevronRight,
  ArrowLeft,
  type LucideIcon,
} from 'lucide-react';
import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Divider } from '@astryxdesign/core/Divider';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Grid } from '@astryxdesign/core/Grid';
import { Heading } from '@astryxdesign/core/Heading';
import { Icon } from '@astryxdesign/core/Icon';
import { HStack, VStack } from '@astryxdesign/core/Layout';
import { Tab, TabList } from '@astryxdesign/core/TabList';
import { Text } from '@astryxdesign/core/Text';
import { Token } from '@astryxdesign/core/Token';
import {
  HELP_ARTICLES,
  HELP_CATEGORIES,
  searchHelpArticles,
  type HelpArticle,
  type HelpCategoryId,
} from '../../../data/helpCenterData';
import { useTranslation } from '../../../core/i18n';

interface HelpCategoryGridProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedCategory: HelpCategoryId | 'all';
  onSelectCategory: (category: HelpCategoryId | 'all') => void;
  onOpenArticle: (article: HelpArticle) => void;
  onContactSupport: () => void;
}

const VISIBLE_CATEGORY_IDS: HelpCategoryId[] = ['billing', 'account', 'gameplay'];

const CATEGORY_ICONS: Record<HelpCategoryId, LucideIcon> = {
  featured: Flame,
  account: UserCheck,
  billing: CreditCard,
  gameplay: Swords,
};

export const HelpCategoryGrid: React.FC<HelpCategoryGridProps> = ({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onSelectCategory,
  onOpenArticle,
  onContactSupport,
}) => {
  const { t, language } = useTranslation();

  const trimmedQuery = searchQuery.trim();
  const isSearching = trimmedQuery.length > 0;

  const visibleCategories = useMemo(
    () =>
      VISIBLE_CATEGORY_IDS.map((id) => HELP_CATEGORIES.find((c) => c.id === id)).filter(
        (c): c is NonNullable<typeof c> => Boolean(c)
      ),
    []
  );

  const filteredArticles = useMemo(
    () => searchHelpArticles(searchQuery, language, selectedCategory),
    [searchQuery, language, selectedCategory]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<HelpCategoryId, number> = {
      featured: 0,
      account: 0,
      billing: 0,
      gameplay: 0,
    };
    for (const article of HELP_ARTICLES) {
      counts[article.categoryId] += 1;
    }
    return counts;
  }, []);

  const renderArticleRow = (article: HelpArticle, showSummary = false) => (
    <button
      key={article.id}
      type="button"
      className="helpArticleLinkRow"
      onClick={() => onOpenArticle(article)}
    >
      <HStack gap={2} vAlign="start" hAlign="between" width="100%">
        <HStack gap={2} vAlign="start">
          <VStack className="helpArticleRowIcon">
            <Icon
              icon={article.isHot ? Flame : FileText}
              size="sm"
              color={article.isHot ? 'accent' : 'secondary'}
            />
          </VStack>
          <VStack gap={0.5} hAlign="start">
            <HStack gap={1.5} vAlign="center" wrap="wrap">
              <Text size="base" weight="medium" color="primary">
                {article.title[language]}
              </Text>
              {article.isHot && (
                <Token label={t('helpCenter.hotTag')} size="sm" color="yellow" />
              )}
            </HStack>
            {showSummary && (
              <Text type="supporting" size="sm" color="secondary" display="block">
                {article.summary[language]}
              </Text>
            )}
          </VStack>
        </HStack>
        <Icon icon={ChevronRight} size="sm" color="secondary" />
      </HStack>
    </button>
  );

  return (
    <VStack gap={4} width="100%">
      {/* Clean 4-tab filter (no horizontal overflow) */}
      <TabList
        value={selectedCategory === 'featured' ? 'all' : selectedCategory}
        onChange={(val) => onSelectCategory(val as HelpCategoryId | 'all')}
        hasDivider={false}
      >
        <Tab
          value="all"
          label={t('helpCenter.allCategories')}
          endContent={<Badge label={HELP_ARTICLES.length} />}
        />
        {visibleCategories.map((cat) => (
          <Tab
            key={cat.id}
            value={cat.id}
            label={cat.title[language]}
            endContent={<Badge label={categoryCounts[cat.id]} />}
          />
        ))}
      </TabList>

      {/* Body: Search / Single-Category Expanded View OR 3-column Topic Overview */}
      {isSearching || selectedCategory !== 'all' ? (
        <VStack gap={3} width="100%">
          <HStack hAlign="between" vAlign="center" wrap="wrap" gap={2} width="100%">
            <Text weight="semibold" size="base" color="secondary">
              {isSearching
                ? t('helpCenter.searchResultsTitle', { count: filteredArticles.length })
                : HELP_CATEGORIES.find((c) => c.id === selectedCategory)?.subtitle[language]}
            </Text>
            <Button
              variant="ghost"
              size="sm"
              icon={<Icon icon={ArrowLeft} size="xsm" />}
              label={isSearching ? t('helpCenter.clearSearch') : t('helpCenter.showAllTopics')}
              onClick={() => {
                onSearchChange('');
                onSelectCategory('all');
              }}
            />
          </HStack>

          {filteredArticles.length === 0 ? (
            <EmptyState
              icon={<Icon icon={Search} size="lg" color="secondary" />}
              title={t('helpCenter.searchEmptyTitle')}
              description={t('helpCenter.searchEmptyDesc')}
              actions={
                <HStack gap={2} vAlign="center" hAlign="center" wrap="wrap">
                  <Button
                    variant="primary"
                    size="sm"
                    label={t('helpCenter.contactCta')}
                    onClick={onContactSupport}
                  />
                  <Button
                    variant="secondary"
                    size="sm"
                    label={t('helpCenter.clearSearch')}
                    onClick={() => {
                      onSearchChange('');
                      onSelectCategory('all');
                    }}
                  />
                </HStack>
              }
            />
          ) : (
            <VStack gap={1.5} width="100%">
              {filteredArticles.map((article) => renderArticleRow(article, true))}
            </VStack>
          )}
        </VStack>
      ) : (
        <Grid columns={{ minWidth: 260, max: 3, repeat: 'fit' }} gap={4} width="100%">
          {visibleCategories.map((category) => {
            const CategoryIcon = CATEGORY_ICONS[category.id];
            const items = HELP_ARTICLES.filter((a) => a.categoryId === category.id);

            return (
              <Card
                key={category.id}
                variant="muted"
                padding={4}
                className="helpCategoryCard"
              >
                <VStack gap={3} width="100%" height="100%" hAlign="start">
                  <HStack gap={2} vAlign="center" hAlign="between" width="100%">
                    <HStack gap={2} vAlign="center">
                      <Icon icon={CategoryIcon} size="md" color="accent" />
                      <Heading level={3} weight="bold">
                        {category.title[language]}
                      </Heading>
                    </HStack>
                    <Badge label={items.length} />
                  </HStack>

                  <Divider />

                  <VStack gap={1} width="100%">
                    {items.slice(0, 4).map((article) => renderArticleRow(article, false))}
                  </VStack>

                  <HStack hAlign="start" width="100%" className="helpCategoryFooter">
                    <Button
                      variant="ghost"
                      size="sm"
                      label={t('helpCenter.viewAll')}
                      endContent={<Icon icon={ChevronRight} size="xsm" />}
                      onClick={() => onSelectCategory(category.id)}
                    />
                  </HStack>
                </VStack>
              </Card>
            );
          })}
        </Grid>
      )}
    </VStack>
  );
};
