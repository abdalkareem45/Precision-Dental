import React from 'react';
import { Sandbox3D22A } from './Sandbox3D22A';
import { Sandbox3D22B } from './Sandbox3D22B';
import {
  Sandbox2D22GiantCellDilemma,
  Sandbox2D22HistologyAndCafeAuLait,
  Sandbox2D22RecurrenceAndTherapy,
} from './Sandboxes2D22';

interface LectureViewProps {
  isDark: boolean;
}

export const Lecture22View: React.FC<LectureViewProps> = ({ isDark }) => {
  return (
    <div className="space-y-8">
      <div className="space-y-6">
        <Sandbox3D22A isDark={isDark} />
        <Sandbox3D22B isDark={isDark} />
      </div>

      <div className="space-y-6">
        <Sandbox2D22GiantCellDilemma />
        <Sandbox2D22HistologyAndCafeAuLait />
        <Sandbox2D22RecurrenceAndTherapy />
      </div>
    </div>
  );
};
