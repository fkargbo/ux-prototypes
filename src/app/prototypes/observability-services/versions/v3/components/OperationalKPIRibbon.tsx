import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Button,
  Card,
  CardBody,
  Content,
  Divider,
  Flex,
  FlexItem,
  Icon,
  Label,
  Popover,
  Spinner,
  Title,
} from '@patternfly/react-core';
import { CheckCircleIcon, ExclamationTriangleIcon } from '@patternfly/react-icons';
import type { CapabilityCardData, CapabilityDependency } from '../types';

type LifecycleState = 'ready' | 'in-progress' | 'failed' | 'available';
type OperatorState = 'ready' | 'installing' | 'failed' | 'available';

interface LifecycleItem {
  id: string;
  title: string;
  state: LifecycleState;
}

interface OperatorItem {
  id: string;
  title: string;
  state: OperatorState;
}

const dependencyStatePriority = (state: CapabilityDependency['state']): number => {
  switch (state) {
    case 'degraded':
      return 4;
    case 'installing':
      return 3;
    case 'attention':
      return 2;
    case 'ready':
      return 1;
    default:
      return 0;
  }
};

const lifecyclePresentation = (state: LifecycleState): { label: string; color: 'green' | 'yellow' | 'red' | 'grey' } => {
  switch (state) {
    case 'ready':
      return { label: 'Ready', color: 'green' };
    case 'in-progress':
      return { label: 'In progress', color: 'yellow' };
    case 'failed':
      return { label: 'Failed', color: 'red' };
    default:
      return { label: 'Available to set up', color: 'grey' };
  }
};

const operatorPresentation = (state: OperatorState): { label: string; color: 'green' | 'yellow' | 'red' | 'grey' } => {
  switch (state) {
    case 'ready':
      return { label: 'Installed', color: 'green' };
    case 'installing':
      return { label: 'Installing', color: 'yellow' };
    case 'failed':
      return { label: 'Failed', color: 'red' };
    default:
      return { label: 'Available to install', color: 'grey' };
  }
};

const StackSummaryPopoverBody: React.FC<{
  lifecycleItems: LifecycleItem[];
  operatorItems: OperatorItem[];
  enabledCount: number;
  inProgressCount: number;
  failedCount: number;
  availableCount: number;
  installedCount: number;
  installingCount: number;
  failedOperatorCount: number;
}> = ({
  lifecycleItems,
  operatorItems,
  enabledCount,
  inProgressCount,
  failedCount,
  availableCount,
  installedCount,
  installingCount,
  failedOperatorCount,
}) => (
  <div className="ols-obs-kpi-popover-body">
    <section aria-labelledby="ols-kpi-capability-lifecycle">
      <Title headingLevel="h3" size="md" id="ols-kpi-capability-lifecycle">
        Capability lifecycle
      </Title>
      <Content component="p" className="ols-obs-kpi-popover__summary">
        <strong>{enabledCount} of {lifecycleItems.length} enabled</strong>
      </Content>
      <Content component="small" className="ols-obs-kpi-popover__subsummary">
        {inProgressCount} in progress · {failedCount} failed · {availableCount} available to set up
      </Content>
      <Flex direction={{ default: 'column' }} gap={{ default: 'gapXs' }} className="ols-obs-kpi-popover__items">
        {lifecycleItems.map((item) => {
          const status = lifecyclePresentation(item.state);
          return (
            <Flex
              key={item.id}
              justifyContent={{ default: 'justifyContentSpaceBetween' }}
              alignItems={{ default: 'alignItemsCenter' }}
              gap={{ default: 'gapSm' }}
              className="ols-obs-kpi-popover__row"
            >
              <Content component="p">{item.title}</Content>
              <Label isCompact color={status.color}>{status.label}</Label>
            </Flex>
          );
        })}
      </Flex>
    </section>

    <Divider className="ols-obs-kpi-popover__divider" />

    <section aria-labelledby="ols-kpi-operator-rollout">
      <Title headingLevel="h3" size="md" id="ols-kpi-operator-rollout">
        Operator rollout
      </Title>
      <Content component="p" className="ols-obs-kpi-popover__summary">
        <strong>{installedCount} installed</strong>
      </Content>
      <Content component="small" className="ols-obs-kpi-popover__subsummary">
        {installedCount} installed · {installingCount} installing · {failedOperatorCount} failed
      </Content>
      <Flex direction={{ default: 'column' }} gap={{ default: 'gapXs' }} className="ols-obs-kpi-popover__items">
        {operatorItems.map((item) => {
          const status = operatorPresentation(item.state);
          return (
            <Flex
              key={item.id}
              justifyContent={{ default: 'justifyContentSpaceBetween' }}
              alignItems={{ default: 'alignItemsCenter' }}
              gap={{ default: 'gapSm' }}
              className="ols-obs-kpi-popover__row"
            >
              <Content component="p">{item.title}</Content>
              <Label isCompact color={status.color}>{status.label}</Label>
            </Flex>
          );
        })}
      </Flex>
    </section>
  </div>
);

export interface OperationalKPIRibbonProps {
  capabilities: CapabilityCardData[];
}

export const OperationalKPIRibbon: React.FC<OperationalKPIRibbonProps> = ({ capabilities }) => {
  const navigate = useNavigate();
  const operatorMap = new Map<string, CapabilityDependency>();

  capabilities.forEach((capability) => {
    capability.dependencies
      ?.filter((dependency) => dependency.category === 'OPERATOR')
      .forEach((dependency) => {
        const current = operatorMap.get(dependency.label);
        if (!current || dependencyStatePriority(dependency.state) > dependencyStatePriority(current.state)) {
          operatorMap.set(dependency.label, dependency);
        }
      });
  });

  const operatorItems: OperatorItem[] = Array.from(operatorMap.values()).map((dependency) => ({
    id: dependency.id,
    title: dependency.label,
    state: dependency.state === 'ready'
      ? 'ready'
      : dependency.state === 'installing'
        ? 'installing'
        : dependency.state === 'degraded' || dependency.state === 'attention'
          ? 'failed'
          : 'available',
  }));
  const installedCount = operatorItems.filter((item) => item.state === 'ready').length;
  const installingCount = operatorItems.filter((item) => item.state === 'installing').length;
  const failedOperatorCount = operatorItems.filter((item) => item.state === 'failed').length;
  const isDayZero = installedCount === 0
    && installingCount === 0
    && capabilities.every((capability) => capability.dependencies?.every((dependency) => dependency.state === 'missing') ?? true);

  const lifecycleItems: LifecycleItem[] = capabilities.map((capability) => {
    let state: LifecycleState;
    if (isDayZero) {
      state = 'available';
    } else {
      switch (capability.status.kind) {
        case 'fully-enabled':
          state = 'ready';
          break;
        case 'degraded':
          state = 'failed';
          break;
        case 'configuration-required':
          state = 'in-progress';
          break;
        default:
          state = 'available';
      }
    }
    return { id: capability.id, title: capability.title, state };
  });

  const enabledCount = lifecycleItems.filter((item) => item.state === 'ready').length;
  const inProgressCount = lifecycleItems.filter((item) => item.state === 'in-progress').length;
  const failedCount = lifecycleItems.filter((item) => item.state === 'failed').length;
  const availableCount = lifecycleItems.filter((item) => item.state === 'available').length;
  const degradedComponents = capabilities.flatMap((capability) =>
    (capability.dependencies ?? [])
      .filter((dependency) => dependency.state === 'degraded')
      .map((dependency) => ({
        id: dependency.id,
        label: dependency.label,
        detail: dependency.detail?.startsWith(dependency.label + ':')
          ? dependency.detail.slice(dependency.label.length + 1).trim()
          : dependency.detail,
      })),
  );
  const installingComponents = capabilities.flatMap((capability) =>
    (capability.dependencies ?? [])
      .filter((dependency) => dependency.state === 'installing')
      .map((dependency) => dependency.label),
  );

  const footerContent = isDayZero ? (
    <Flex direction={{ default: 'column' }} gap={{ default: 'gapSm' }}>
      <Content component="p" className="ols-obs-kpi-popover__footer-copy">
        Select Install on a capability card to deploy the Cluster Observability Operator (COO) and required dependencies.
      </Content>
      <Button variant="link" isInline onClick={() => navigate('/core/operators/hub')}>
        Operators → OperatorHub
      </Button>
    </Flex>
  ) : (
    <Flex direction={{ default: 'column' }} gap={{ default: 'gapSm' }}>
      <Content component="p" className="ols-obs-kpi-popover__footer-copy">
        {inProgressCount > 0 ? inProgressCount + ' capabilities need configuration. ' : ''}
        {degradedComponents.length > 0
          ? degradedComponents.map((component) => component.label + ' is degraded' + (component.detail ? ' (' + component.detail + ')' : '') + '.').join(' ')
          : installingComponents.length > 0
            ? installingComponents.join(', ') + ' ' + (installingComponents.length === 1 ? 'is' : 'are') + ' installing.'
            : 'No components are degraded or installing.'}
      </Content>
      <Button variant="link" isInline onClick={() => navigate('/core/operators/installed')}>
        View in Installed Operators
      </Button>
    </Flex>
  );

  return (
    <section aria-label="Stack summary" className="ols-obs-kpi-ribbon">
      <Card isCompact className="ols-obs-kpi-card">
        <CardBody className="ols-obs-kpi-card__body">
          <Flex
            alignItems={{ default: 'alignItemsCenter' }}
            gap={{ default: 'gapSm', md: 'gapMd' }}
            className="ols-obs-kpi-card__summary-row"
          >
            <FlexItem>
              <Content component="p" className="ols-obs-kpi-card__title">Stack summary</Content>
            </FlexItem>
            <Divider orientation={{ default: 'horizontal', md: 'vertical' }} />
            <FlexItem>
              <Flex alignItems={{ default: 'alignItemsCenter' }} gap={{ default: 'gapSm' }} className="ols-obs-kpi-card__metric">
                <span className="ols-obs-kpi-card__metric-label">Capabilities enabled</span>
                <Popover
                  position="bottom-end"
                  enableFlip
                  hasAutoWidth
                  maxWidth="440px"
                  headerContent="Stack summary details"
                  bodyContent={(
                    <StackSummaryPopoverBody
                      lifecycleItems={lifecycleItems}
                      operatorItems={operatorItems}
                      enabledCount={enabledCount}
                      inProgressCount={inProgressCount}
                      failedCount={failedCount}
                      availableCount={availableCount}
                      installedCount={installedCount}
                      installingCount={installingCount}
                      failedOperatorCount={failedOperatorCount}
                    />
                  )}
                  footerContent={footerContent}
                >
                  <Button
                    variant="link"
                    isInline
                    className="ols-obs-kpi-card__number ols-obs-kpi-card__number--link"
                    aria-label={enabledCount + ' of ' + capabilities.length + ' capabilities enabled. View stack summary breakdown.'}
                  >
                    {enabledCount}/{capabilities.length}
                  </Button>
                </Popover>
              </Flex>
            </FlexItem>
            <Divider orientation={{ default: 'horizontal', md: 'vertical' }} />
            <FlexItem>
              <Flex alignItems={{ default: 'alignItemsCenter' }} gap={{ default: 'gapSm' }} className="ols-obs-kpi-card__metric">
                <span className="ols-obs-kpi-card__metric-label">Operators installed</span>
                {failedOperatorCount > 0 ? (
                  <Icon status="warning" aria-hidden><ExclamationTriangleIcon /></Icon>
                ) : installedCount > 0 ? (
                  <Icon status="success" aria-hidden><CheckCircleIcon /></Icon>
                ) : installingCount > 0 ? (
                  <Spinner size="sm" isInline aria-label="Operators installing" />
                ) : null}
                <strong className="ols-obs-kpi-card__number">{installedCount}</strong>
              </Flex>
            </FlexItem>
          </Flex>
        </CardBody>
      </Card>
    </section>
  );
};
