import React from 'react';
import { Sandbox3D18A } from './Sandbox3D18A';
import { Sandbox3D18B } from './Sandbox3D18B';
import { Sandbox2D18DjdTriad, Sandbox2D18RomEvaluator, Sandbox2D18TherapyPlanner } from './Sandboxes2D18';

interface LectureViewProps {
  isDark: boolean;
}

export const Lecture18View: React.FC<LectureViewProps> = ({ isDark }) => {
  return (
    <div className="space-y-8">
      <div className="space-y-6">
        <Sandbox3D18A isDark={isDark} />
        <Sandbox3D18B isDark={isDark} />
      </div>

      <div className="space-y-6">
        <Sandbox2D18RomEvaluator />
        <Sandbox2D18DjdTriad />
        <Sandbox2D18TherapyPlanner />
      </div>
    </div>
  );
};
