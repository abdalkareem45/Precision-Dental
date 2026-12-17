import { LECTURES_DATA } from './lecturesData';
import { ALL_LECTURES } from './lectures';

export interface CurriculumLecture {
  id: number;
  title: string;
  subtitle: string;
  summary: string;
  detail: string;
  keywords: string[];
  takeaways: { title: string; description: string; significance: 'crucial' | 'warning' | 'tip' }[];
}

export const CURRICULUM_LECTURES: CurriculumLecture[] = [
  ...Object.values(LECTURES_DATA).map(({ meta, clinicalPearls }) => ({
    id: meta.id,
    title: meta.title,
    subtitle: meta.arabicTitle,
    summary: meta.summary,
    detail: 'Clinical case studies and focused exam review',
    keywords: meta.keyTopics,
    takeaways: clinicalPearls,
  })),
  ...ALL_LECTURES.map(lecture => ({
    id: lecture.number,
    title: lecture.title,
    subtitle: lecture.category,
    summary: lecture.objectives.join(' '),
    detail: 'Clinical case studies and focused exam review',
    keywords: [...lecture.objectives, lecture.arabicTitle],
    takeaways: lecture.keyConcepts.map(concept => ({
      title: concept.title,
      description: concept.summary,
      significance: 'tip' as const,
    })),
  })),
].sort((a, b) => a.id - b.id);

if (CURRICULUM_LECTURES.length !== 25 || CURRICULUM_LECTURES.some((lecture, index) => lecture.id !== index + 1)) {
  throw new Error('Preventive Dentistry curriculum must contain Lectures 1–25 in order.');
}
