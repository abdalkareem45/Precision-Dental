import React from 'react';
import { Sandbox2DConfig } from '../../types/lecture';
import { DiagramSandbox2D } from './DiagramSandbox2D';
import { CalculatorSandbox2D } from './CalculatorSandbox2D';
import { SequenceSandbox2D } from './SequenceSandbox2D';
import { DecisionSandbox2D } from './DecisionSandbox2D';
import { CompareSandbox2D } from './CompareSandbox2D';
import { QuizSandbox2D } from './QuizSandbox2D';

interface Sandbox2DContainerProps {
  config: Sandbox2DConfig;
  index: number;
  lectureNumber: number;
}

export const Sandbox2DContainer: React.FC<Sandbox2DContainerProps> = ({
  config,
  index,
  lectureNumber,
}) => {
  const indexLabel = `#${index + 1}`;
  switch (config.kind) {
    case 'diagram':
      return <DiagramSandbox2D config={config} indexLabel={indexLabel} />;
    case 'calculator':
      return <CalculatorSandbox2D config={config} indexLabel={indexLabel} />;
    case 'sequence':
      return <SequenceSandbox2D config={config} indexLabel={indexLabel} />;
    case 'decision':
      return <DecisionSandbox2D config={config} indexLabel={indexLabel} />;
    case 'compare':
      return <CompareSandbox2D config={config} indexLabel={indexLabel} />;
    case 'quiz':
      return <QuizSandbox2D config={config} lectureNumber={lectureNumber} />;
  }
};
