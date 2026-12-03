import { ALL_LECTURES } from './src/data/lectures';
import { LectureView } from './src/components/LectureView';
import type { OrthodonticsStudioLectureTab } from '../../navigation';

interface AdditionalOrthodonticsLectureProps {
  lectureId: OrthodonticsStudioLectureTab;
  onNavigate: (id: string) => void;
}

export default function AdditionalOrthodonticsLecture({
  lectureId,
  onNavigate,
}: AdditionalOrthodonticsLectureProps) {
  const index = ALL_LECTURES.findIndex(lecture => lecture.id === lectureId);
  const lecture = ALL_LECTURES[index];

  if (!lecture) {
    throw new Error(`No orthodontics lecture found for ${lectureId}.`);
  }

  return (
    <LectureView
      key={lecture.id}
      lecture={lecture}
      isDark={false}
      prevLecture={ALL_LECTURES[index - 1]}
      nextLecture={ALL_LECTURES[index + 1]}
      onNavigate={onNavigate}
    />
  );
}
