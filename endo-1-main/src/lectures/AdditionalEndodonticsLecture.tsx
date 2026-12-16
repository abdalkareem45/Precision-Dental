import { lazy } from 'react';
import { LectureNumberContext } from './curriculum/LectureNumberContext';

const Lecture10 = lazy(() =>
  import('./additional-10-13/lectures/lecture-10/Lecture10View').then(module => ({
    default: module.Lecture10View,
  }))
);
const Lecture11 = lazy(() =>
  import('./additional-10-13/lectures/lecture-11/Lecture11View').then(module => ({
    default: module.Lecture11View,
  }))
);
const Lecture12 = lazy(() =>
  import('./additional-10-13/lectures/lecture-12/Lecture12View').then(module => ({
    default: module.Lecture12View,
  }))
);
const Lecture13 = lazy(() =>
  import('./additional-10-13/lectures/lecture-13/Lecture13View').then(module => ({
    default: module.Lecture13View,
  }))
);

const lectureDetails = {
  10: {
    title: 'Restoration of Endodontically Treated Teeth',
    pdf: 'endo_10_65a2396e.pdf',
    View: Lecture10,
  },
  11: {
    title: 'Endodontic-Periodontal Relation',
    pdf: 'endo_11_22d06132.pdf',
    View: Lecture11,
  },
  12: {
    title: 'Microbiology in Endodontics',
    pdf: 'micro_lec_12_endo_bdc4d217.pdf',
    View: Lecture12,
  },
  13: {
    title: 'Tooth Discoloration and Bleaching',
    pdf: 'endo_13_e634a21f.pdf',
    View: Lecture13,
  },
} as const;

interface AdditionalEndodonticsLectureProps {
  lectureNumber: keyof typeof lectureDetails;
}

export default function AdditionalEndodonticsLecture({
  lectureNumber,
}: AdditionalEndodonticsLectureProps) {
  const { title, View } = lectureDetails[lectureNumber];

  return (
    <LectureNumberContext.Provider value={String(lectureNumber).padStart(2, '0')}>
    <main className="mx-auto w-full max-w-[1200px] px-4 py-6 sm:px-6">
      <div className="px-4 py-6 sm:px-6">
        <p className="text-xs font-bold tracking-[0.12em] text-[#C9A24B]">5TH-YEAR CURRICULUM • ENDODONTICS • LECTURE {String(lectureNumber).padStart(2, '0')}</p>
        <h1 className="mt-2 text-2xl font-bold sm:text-3xl">{title}</h1>
      </div>
      <div className="px-4 pb-8 sm:px-6">
        <View darkMode />
      </div>
    </main>
    </LectureNumberContext.Provider>
  );
}
