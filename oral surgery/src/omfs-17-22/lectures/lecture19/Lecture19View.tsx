import React from 'react';
import { Sandbox3D19A } from './Sandbox3D19A';
import { Sandbox3D19B } from './Sandbox3D19B';
import {
  Sandbox2D19FlapDesigner,
  Sandbox2D19GeneticsAndFeeding,
  Sandbox2D19TimingAndGrafts,
} from './Sandboxes2D19';

interface LectureViewProps {
  isDark: boolean;
}

export const Lecture19View: React.FC<LectureViewProps> = ({ isDark }) => {
  return (
    <div className="space-y-8">
      <div className="space-y-6">
        <Sandbox3D19A isDark={isDark} />
        <Sandbox3D19B isDark={isDark} />
      </div>

      <div className="space-y-6">
        <Sandbox2D19FlapDesigner />
        <Sandbox2D19TimingAndGrafts />
        <Sandbox2D19GeneticsAndFeeding />
      </div>
    </div>
  );
};
