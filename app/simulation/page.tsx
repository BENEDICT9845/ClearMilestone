import type { Metadata } from 'next';

import { SimulationClient } from './simulation-client';

export const metadata: Metadata = {
  title: 'ClearMilestone Simulation — from contract to cash, end to end',
  description:
    'Walk one milestone-based export contract from signature to payment: obligation extraction, evidence, pre-invoice readiness, the existing billing workflow, the CFO portfolio and the vision. No login, fictional data.',
};

export default function SimulationPage() {
  return <SimulationClient />;
}
