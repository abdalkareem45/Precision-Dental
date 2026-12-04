import React from 'react';
import { Sandbox3D17A } from './Sandbox3D17A';
import { Sandbox3D17B } from './Sandbox3D17B';
import {
  Sandbox2D17ImagingTriage,
  Sandbox2D17LaserAndSclero,
  Sandbox2D17NaturalHistory,
} from './Sandboxes2D17';

interface LectureViewProps {
  isDark: boolean;
}

export const Lecture17View: React.FC<LectureViewProps> = ({ isDark }) => {
  return (
    <div className="space-y-8">
      <div className="space-y-6">
        <Sandbox3D17A isDark={isDark} />
        <Sandbox3D17B isDark={isDark} />
      </div>

      <div className="space-y-6">
        <Sandbox2D17NaturalHistory />
        <Sandbox2D17LaserAndSclero />
        <Sandbox2D17ImagingTriage />
      </div>
    </div>
  );
};
