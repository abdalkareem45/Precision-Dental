import React from 'react';
import type { Sandbox2DConfig } from '../../types/lecture';
import { AnatomyMap2D } from './AnatomyMap2D';
import { Simulator2D } from './Simulator2D';
import { DecisionLab2D } from './DecisionLab2D';
import { CaseQuiz2D } from './CaseQuiz2D';

interface Sandbox2DRendererProps {
  config: Sandbox2DConfig;
  onQuizScore?: (correct: number, total: number) => void;
}

export const Sandbox2DRenderer: React.FC<Sandbox2DRendererProps> = ({
  config,
  onQuizScore,
}) => {
  switch (config.kind) {
    case 'anatomy-map':
      return <AnatomyMap2D config={config} />;
    case 'simulator':
      return <Simulator2D config={config} />;
    case 'decision-lab':
      return <DecisionLab2D config={config} />;
    case 'case-quiz':
      return <CaseQuiz2D config={config} onScoreChange={onQuizScore} />;
  }
};
