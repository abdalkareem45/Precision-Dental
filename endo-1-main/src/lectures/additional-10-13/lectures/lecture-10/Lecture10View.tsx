import React from 'react';
import { PostFerrule3DSandbox } from './components/PostFerrule3DSandbox';
import { ToothLossStrategy3DSandbox } from './components/ToothLossStrategy3DSandbox';
import { DentinHydration2DSandbox } from './components/DentinHydration2DSandbox';
import { PostCalibrator2DSandbox } from './components/PostCalibrator2DSandbox';
import { FerruleFatigue2DSandbox } from './components/FerruleFatigue2DSandbox';
import { ProcedureQuiz2DSandbox } from './components/ProcedureQuiz2DSandbox';

interface Lecture10ViewProps {
  darkMode: boolean;
}

export const Lecture10View: React.FC<Lecture10ViewProps> = ({ darkMode }) => {
  return (
    <div className="space-y-8">
      <div id="lec10-3d-post" className="scroll-mt-24">
        <PostFerrule3DSandbox darkMode={darkMode} />
      </div>
      <div id="lec10-3d-loss" className="scroll-mt-24">
        <ToothLossStrategy3DSandbox darkMode={darkMode} />
      </div>
      <div id="lec10-2d-dentin" className="scroll-mt-24">
        <DentinHydration2DSandbox />
      </div>
      <div id="lec10-2d-calibrator" className="scroll-mt-24">
        <PostCalibrator2DSandbox />
      </div>
      <div id="lec10-2d-fatigue" className="scroll-mt-24">
        <FerruleFatigue2DSandbox />
      </div>
      <div id="lec10-2d-workflow" className="scroll-mt-24">
        <ProcedureQuiz2DSandbox />
      </div>
    </div>
  );
};
