export type LectureId = 'lecture-1' | 'lecture-2' | 'lecture-3';

export type ThemeMode = 'light' | 'dark';

export interface LectureMeta {
  id: LectureId;
  number: string;
  shortTitle: string;
  title: string;
  lecturer: string;
  sourceLabel: string;
  summary: string;
  objectives: string[];
  sandboxCount3D: number;
  sandboxCount2D: number;
}

export interface CameraPreset {
  id: string;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}
