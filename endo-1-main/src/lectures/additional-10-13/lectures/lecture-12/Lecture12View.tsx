import React from 'react';
import { CanalGradient3DSandbox } from './components/CanalGradient3DSandbox';
import { BiofilmMatrix3DSandbox } from './components/BiofilmMatrix3DSandbox';
import { InfectionRoutes2DSandbox } from './components/InfectionRoutes2DSandbox';
import { PadMechanism2DSandbox } from './components/PadMechanism2DSandbox';
import { MedicamentsAntibiotics2DSandbox } from './components/MedicamentsAntibiotics2DSandbox';
import { MicrobeClassifierQuiz2DSandbox } from './components/MicrobeClassifierQuiz2DSandbox';

interface Lecture12ViewProps {
  darkMode: boolean;
}

export const Lecture12View: React.FC<Lecture12ViewProps> = ({ darkMode }) => {
  return (
    <div className="space-y-8">
      <div id="lec12-3d-gradient" className="scroll-mt-24">
        <CanalGradient3DSandbox darkMode={darkMode} />
      </div>
      <div id="lec12-3d-biofilm" className="scroll-mt-24">
        <BiofilmMatrix3DSandbox darkMode={darkMode} />
      </div>
      <div id="lec12-2d-routes" className="scroll-mt-24">
        <InfectionRoutes2DSandbox />
      </div>
      <div id="lec12-2d-pad" className="scroll-mt-24">
        <PadMechanism2DSandbox />
      </div>
      <div id="lec12-2d-meds" className="scroll-mt-24">
        <MedicamentsAntibiotics2DSandbox />
      </div>
      <div id="lec12-2d-quiz" className="scroll-mt-24">
        <MicrobeClassifierQuiz2DSandbox />
      </div>
    </div>
  );
};
