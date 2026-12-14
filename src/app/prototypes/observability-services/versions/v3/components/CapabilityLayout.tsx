import React, { useMemo, useState } from 'react';
import {
  Button,
  EmptyState,
  EmptyStateActions,
  EmptyStateBody,
  EmptyStateFooter,
  Flex,
  FlexItem,
  Grid,
  GridItem,
  SearchInput,
  Title,
} from '@patternfly/react-core';
import { SearchIcon } from '@patternfly/react-icons';
import { CapabilityCard } from './CapabilityCard';
import { OperationalKPIRibbon } from './OperationalKPIRibbon';
import type { CapabilityCardData } from '../types';

export interface CapabilityLayoutProps {
  capabilities: CapabilityCardData[];
  onDepAction?: (depId: string) => void;
}

const searchText = (capability: CapabilityCardData): string => [
  capability.title,
  capability.subtitle,
  capability.summary,
  ...capability.searchTerms,
  ...(capability.dependencies ?? []).map((dependency) => dependency.label),
].filter(Boolean).join(' ').toLocaleLowerCase();

export const CapabilityLayout: React.FC<CapabilityLayoutProps> = ({ capabilities, onDepAction }) => {
  const [searchValue, setSearchValue] = useState('');
  const sortedCapabilities = useMemo(
    () => [...capabilities].sort((a, b) => a.title.localeCompare(b.title, undefined, { sensitivity: 'base' })),
    [capabilities],
  );
  const filteredCapabilities = useMemo(() => {
    const query = searchValue.trim().toLocaleLowerCase();
    return query
      ? sortedCapabilities.filter((capability) => searchText(capability).includes(query))
      : sortedCapabilities;
  }, [searchValue, sortedCapabilities]);

  return (
    <section aria-labelledby="ols-obs-capabilities-heading">
      <Flex
        justifyContent={{ default: 'justifyContentSpaceBetween' }}
        alignItems={{ default: 'alignItemsCenter' }}
        flexWrap={{ default: 'wrap' }}
        gap={{ default: 'gapMd' }}
        className="ols-obs-services-capabilities-toolbar"
      >
        <FlexItem className="ols-obs-services-capabilities-toolbar__left">
          <Flex
            alignItems={{ default: 'alignItemsCenter' }}
            flexWrap={{ default: 'wrap' }}
            gap={{ default: 'gapMd' }}
            className="ols-obs-services-capabilities-toolbar__left-group"
          >
            <Title
              headingLevel="h2"
              size="lg"
              id="ols-obs-capabilities-heading"
              className="ols-obs-services-section-title"
            >
              Capabilities
            </Title>
            <SearchInput
              aria-label="Filter capabilities by keyword"
              placeholder="Filter by keyword"
              value={searchValue}
              onChange={(_event, value) => setSearchValue(value)}
              onClear={() => setSearchValue('')}
            />
          </Flex>
        </FlexItem>
        <FlexItem className="ols-obs-services-capabilities-toolbar__summary">
          <OperationalKPIRibbon capabilities={capabilities} />
        </FlexItem>
      </Flex>

      {filteredCapabilities.length === 0 ? (
        <EmptyState
          titleText="No matching capabilities found"
          icon={SearchIcon}
          headingLevel="h3"
          className="ols-obs-services-empty-state"
        >
          <EmptyStateBody>Try a different search or clear the current search.</EmptyStateBody>
          <EmptyStateFooter>
            <EmptyStateActions>
              <Button variant="link" onClick={() => setSearchValue('')}>
                Clear search
              </Button>
            </EmptyStateActions>
          </EmptyStateFooter>
        </EmptyState>
      ) : (
        <Grid hasGutter className="ols-obs-services-section-cards ols-obs-services-capability-grid">
          {filteredCapabilities.map((capability) => (
            <GridItem key={capability.id} span={12} md={6} lg={3}>
              <CapabilityCard capability={capability} onDepAction={onDepAction} />
            </GridItem>
          ))}
        </Grid>
      )}
    </section>
  );
};
