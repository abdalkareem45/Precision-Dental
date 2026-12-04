import React from 'react';
import { WalkingBleach3DSandbox } from './components/WalkingBleach3DSandbox';
import { Discoloration3DSandbox } from './components/Discoloration3DSandbox';
import { BleachingRedox2DSandbox } from './components/BleachingRedox2DSandbox';
import { DiscolorationMatrix2DSandbox } from './components/DiscolorationMatrix2DSandbox';
import { ProtocolEffects2DSandbox } from './components/ProtocolEffects2DSandbox';
import { ContraindicationsQuiz2DSandbox } from './components/ContraindicationsQuiz2DSandbox';

interface Lecture13ViewProps {
  darkMode: boolean;
}

export const Lecture13View: React.FC<Lecture13ViewProps> = ({ darkMode }) => {
  return (
    <div className="space-y-8">
      <div id="lec13-3d-walking" className="scroll-mt-24">
        <WalkingBleach3DSandbox darkMode={darkMode} />
      </div>
      <div id="lec13-3d-stains" className="scroll-mt-24">
        <Discoloration3DSandbox darkMode={darkMode} />
      </div>
      <div id="lec13-2d-redox" className="scroll-mt-24">
        <BleachingRedox2DSandbox />
      </div>
      <div id="lec13-2d-etiology" className="scroll-mt-24">
        <DiscolorationMatrix2DSandbox />
      </div>
      <div id="lec13-2d-protocol" className="scroll-mt-24">
        <ProtocolEffects2DSandbox />
      </div>
      <div id="lec13-2d-screen" className="scroll-mt-24">
        <ContraindicationsQuiz2DSandbox />
      </div>
    </div>
  );
};
