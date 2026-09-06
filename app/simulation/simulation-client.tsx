'use client';

import { useEffect, useRef } from 'react';

import { initSimulation } from './simulation-engine';
import { simulationMarkup } from './simulation-markup';

export function SimulationClient() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!root.current) return;
    return initSimulation(root.current);
  }, []);

  return <div ref={root} className="cm-sim" dangerouslySetInnerHTML={{ __html: simulationMarkup }} />;
}
