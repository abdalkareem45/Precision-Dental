import React from 'react';
import { Sandbox3D21A } from './Sandbox3D21A';
import { Sandbox3D21B } from './Sandbox3D21B';
import {
  Sandbox2D21BrafAndBiopsy,
  Sandbox2D21RadiographicDiff,
  Sandbox2D21WhoAndMalignant,
} from './Sandboxes2D21';

interface LectureViewProps {
  isDark: boolean;
}

export const Lecture21View: React.FC<LectureViewProps> = ({ isDark }) => {
  return (
    <div className="space-y-8">
      <div className="space-y-6">
        <Sandbox3D21A isDark={isDark} />
        <Sandbox3D21B isDark={isDark} />
      </div>

      <div className="space-y-6">
        <Sandbox2D21RadiographicDiff />
        <Sandbox2D21BrafAndBiopsy />
        <Sandbox2D21WhoAndMalignant />
      </div>
    </div>
  );
};
