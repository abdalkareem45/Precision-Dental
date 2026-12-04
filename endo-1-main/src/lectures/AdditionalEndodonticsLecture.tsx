import { lazy } from 'react';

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
  const { title, pdf, View } = lectureDetails[lectureNumber];

  return (
    <main>
      <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6">
        <p className="text-sm font-bold text-precision-gold">Lecture {lectureNumber}</p>
        <h1 className="mt-2 text-2xl font-bold sm:text-3xl">{title}</h1>
        <a
          href={`./assets/endo-studio/aistudio/${pdf}`}
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-flex text-sm font-semibold text-precision-gold underline underline-offset-4"
        >
          Source PDF
        </a>
      </div>
      <div className="mx-auto max-w-[1440px] px-4 pb-8 sm:px-6">
        <View darkMode={false} />
      </div>
    </main>
  );
}
