import React from 'react';
import { Sandbox2DSpec } from '../../types/lecture';
import { SandboxesLec10to13 } from './SandboxesLec10to13';
import { SandboxesLec14to17 } from './SandboxesLec14to17';
import { SandboxesLec18to21 } from './SandboxesLec18to21';
import { SandboxesLec22to25 } from './SandboxesLec22to25';

interface Sandbox2DRendererProps {
  spec: Sandbox2DSpec;
  index: number;
}

export const Sandbox2DRenderer: React.FC<Sandbox2DRendererProps> = ({ spec, index }) => {
  const prefix = spec.widgetKey.split('-')[0];
  if (prefix === '10' || prefix === '11' || prefix === '12' || prefix === '13') {
    return <SandboxesLec10to13 spec={spec} index={index} />;
  }
  if (prefix === '14' || prefix === '15' || prefix === '16' || prefix === '17') {
    return <SandboxesLec14to17 spec={spec} index={index} />;
  }
  if (prefix === '18' || prefix === '19' || prefix === '20' || prefix === '21') {
    return <SandboxesLec18to21 spec={spec} index={index} />;
  }
  return <SandboxesLec22to25 spec={spec} index={index} />;
};
