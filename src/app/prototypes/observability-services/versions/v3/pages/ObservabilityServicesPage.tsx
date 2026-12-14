import React, { useCallback, useState } from 'react';
import {
  Alert,
  AlertActionCloseButton,
  Content,
  Title,
} from '@patternfly/react-core';
import {
  CAPABILITY_CARDS_V2_DAY0,
  CAPABILITY_CARDS_V2_DAY1,
} from '../data';
import { CapabilityLayout } from '../components/CapabilityLayout';
import { VersionSelector } from '../components/VersionSelector';
import {
  SimulationStepBanner,
  type SimulationStep,
} from '../components/SimulationStepBanner';
import { useInjectBannerActions } from '@app/core/BannerActionsContext';
import '../observability-services.css';

/**
 * Observe → Observability services
 * Post–Cluster Observability Operator installation hub.
 *
 * v3.0.0 is an isolated 1:1 baseline of the v2.0.0 Day 0 / Day 1 simulation.
 *
 * v3 simulation:
 *   Day 0 — COO installed, MonitoringStack CR not configured.
 *   Day 1 — MonitoringStack configured; Metrics & Alerting becomes active.
 *   Transition triggered by the SimulationStepBanner button OR by clicking
 *   the "Configure" dep-action on the MonitoringStack CR dep row.
 */
export const ObservabilityServicesPage: React.FC = () => {
  const [isScopeAlertVisible, setIsScopeAlertVisible] = useState(true);
  const [simulationStep, setSimulationStep] = useState<SimulationStep>('day0');

  useInjectBannerActions(<VersionSelector />);

  const v2Cards =
    simulationStep === 'day0' ? CAPABILITY_CARDS_V2_DAY0 : CAPABILITY_CARDS_V2_DAY1;

  // Called by CapabilityCard when an inline dep-action button is clicked.
  // Clicking "Install COO" (dep id 'coo-operator') on any card advances Day 0 → Day 1.
  const handleDepAction = useCallback(
    (depId: string) => {
      if (depId === 'coo-operator' && simulationStep === 'day0') {
        setSimulationStep('day1');
      }
    },
    [simulationStep],
  );

  return (
    <div className="ols-obs-services-page">
      <div className="template-page-heading">
        <Title headingLevel="h1" size="2xl">
          Observability services
        </Title>
        <Content component="p">
          Manage observability capabilities and access cluster tools for metrics, logs, and traces.
        </Content>
        {isScopeAlertVisible ? (
          <Alert
            className="ols-obs-services-alert"
            variant="info"
            isInline
            title="Cluster-wide scope"
            actionClose={
              <AlertActionCloseButton
                title="Close scope information"
                onClose={() => setIsScopeAlertVisible(false)}
              />
            }
          >
            Status labels show configuration readiness across the cluster, not live telemetry severity.
          </Alert>
        ) : null}
      </div>

      <div
        className="template-page-content"
        role="main"
        aria-label="Observability services content"
      >
        <CapabilityLayout
          capabilities={v2Cards}
          onDepAction={handleDepAction}
        />
      </div>

      {/* Floating prototype control — fixed bottom-left, outside the page design */}
      <SimulationStepBanner
        step={simulationStep}
        onAdvance={() => setSimulationStep('day1')}
        onReset={() => setSimulationStep('day0')}
      />
    </div>
  );
};
