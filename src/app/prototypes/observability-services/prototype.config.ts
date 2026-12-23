import { PrototypeConfig } from '@app/core/types';

export const config: PrototypeConfig = {
  id: 'observability-services',
  name: 'Observability services',
  description:
    'Observe → Observability services page. Versioned Day 0 and Day 1 prototype for observability capability readiness.',
  owner: {
    name: 'Foday Kargbo',
    slack: '@Foday',
    email: 'fkargbo@redhat.com',
  },
  version: '3.0.0',
  status: 'in-progress',
  persona: {
    name: 'Cluster Administrator / SRE',
    role: 'Managing observability services and operators',
  },
  perspectives: ['core-platforms'],
  tags: ['Observability', 'Observe', 'Services'],
  createdAt: '2026-07-29',
  updatedAt: '2026-12-13',
  shareUrl: '/core/observe/observability-services',
  badgeLabel: 'UXD prototype - Observability Overview Design',
};
