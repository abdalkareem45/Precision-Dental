import React from 'react';
import { EndoPerioLesions3DSandbox } from './components/EndoPerioLesions3DSandbox';
import { PerforationResection3DSandbox } from './components/PerforationResection3DSandbox';
import { VirtualProbe2DSandbox } from './components/VirtualProbe2DSandbox';
import { DifferentialMatrix2DSandbox } from './components/DifferentialMatrix2DSandbox';
import { PalatogingivalGroove2DSandbox } from './components/PalatogingivalGroove2DSandbox';
import { TriageQuiz2DSandbox } from './components/TriageQuiz2DSandbox';

interface Lecture11ViewProps {
  darkMode: boolean;
}

export const Lecture11View: React.FC<Lecture11ViewProps> = ({ darkMode }) => {
  return (
    <div className="space-y-8">
      <div id="lec11-3d-lesions" className="scroll-mt-24">
        <EndoPerioLesions3DSandbox darkMode={darkMode} />
      </div>
      <div id="lec11-3d-surgery" className="scroll-mt-24">
        <PerforationResection3DSandbox darkMode={darkMode} />
      </div>
      <div id="lec11-2d-probe" className="scroll-mt-24">
        <VirtualProbe2DSandbox />
      </div>
      <div id="lec11-2d-matrix" className="scroll-mt-24">
        <DifferentialMatrix2DSandbox />
      </div>
      <div id="lec11-2d-groove" className="scroll-mt-24">
        <PalatogingivalGroove2DSandbox />
      </div>
      <div id="lec11-2d-triage" className="scroll-mt-24">
        <TriageQuiz2DSandbox />
      </div>
    </div>
  );
};
