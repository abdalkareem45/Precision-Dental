import { getLectureById } from '../data/lectures';
import type { LectureId } from '../types/lecture';

export function clinicalLabEyebrow(lectureId: LectureId, labIndex: number, topic: string): string {
  const lectureNumber = getLectureById(lectureId).numberLabel
    .replace(/^Lecture\s+/i, '')
    .replace(/^([1-9])(?=\b)/, '0$1');
  const clinicalTopic = topic
    .replace(/\b(?:2D|3D|Sandboxes?)\b/gi, '')
    .replace(/^\s*clinical(?:\s+|$)/i, '')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
  return `LAB ${lectureNumber}.${labIndex} • CLINICAL ${clinicalTopic.toUpperCase()} EXPLORER`;
}