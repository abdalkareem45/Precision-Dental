import React from 'react';
import { Sandbox3D20A } from './Sandbox3D20A';
import { Sandbox3D20B } from './Sandbox3D20B';
import {
  Sandbox2D20FreyAndComplications,
  Sandbox2D20Sialolithiasis,
  Sandbox2D20TumorsAndSialadenitis,
} from './Sandboxes2D20';

interface LectureViewProps {
  isDark: boolean;
}

export const Lecture20View: React.FC<LectureViewProps> = ({ isDark }) => {
  return (
    <div className="space-y-8">
      <div className="space-y-6">
        <Sandbox3D20A isDark={isDark} />
        <Sandbox3D20B isDark={isDark} />
      </div>

      <div className="space-y-6">
        <Sandbox2D20Sialolithiasis />
        <Sandbox2D20TumorsAndSialadenitis />
        <Sandbox2D20FreyAndComplications />
      </div>
    </div>
  );
};
