import { useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';

const QUESTIONS = [
  {
    id: 'avulsion',
    prompt: 'A permanent incisor with an open apex is avulsed and has been stored in milk for 25 minutes. What is the preferred immediate approach?',
    options: [
      { id: 'a', text: 'Rinse gently, replant, use a flexible splint, and monitor for revascularization.' },
      { id: 'b', text: 'Leave the tooth out and arrange delayed replacement after root completion.' },
      { id: 'c', text: 'Complete pulpectomy before replanting the tooth.' },
    ],
    correctOptionId: 'a',
  },
  {
    id: 'hemophilia',
    prompt: 'A child with severe Hemophilia A needs restorative care. Which injection should be avoided without appropriate factor replacement and medical planning?',
    options: [
      { id: 'a', text: 'Topical anesthesia at the gingival margin.' },
      { id: 'b', text: 'Inferior alveolar nerve block because a deep-space hematoma can threaten the airway.' },
      { id: 'c', text: 'Local infiltration because it predictably causes bone necrosis.' },
    ],
    correctOptionId: 'b',
  },
  {
    id: 'intrusion',
    prompt: 'A primary incisor is intruded with its root displaced toward the developing permanent successor. What is the key management principle?',
    options: [
      { id: 'a', text: 'Replant the primary tooth and stabilize it with a rigid splint.' },
      { id: 'b', text: 'Extract the primary tooth when it encroaches on the permanent tooth germ.' },
      { id: 'c', text: 'Perform immediate root-canal treatment and retain the primary tooth.' },
    ],
    correctOptionId: 'b',
  },
] as const;

interface PediatricSelfAssessmentProps {
  lectureNumber: number;
}

export function PediatricSelfAssessment({ lectureNumber }: PediatricSelfAssessmentProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const answeredCount = Object.keys(answers).length;
  const correctCount = QUESTIONS.filter((question) => answers[question.id] === question.correctOptionId).length;
  const paddedLectureNumber = String(lectureNumber).padStart(2, '0');

  const resetQuiz = () => {
    setAnswers({});
    setChecked(false);
  };

  return (
    <section id="pediatric-section-assessment" tabIndex={-1} className="pediatric-self-assessment space-y-4 rounded-2xl border border-white/15 bg-[#071433] p-5 sm:p-7" aria-labelledby="pediatric-self-assessment-title">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#C9A24B]">
            SELF-ASSESSMENT • LECTURE {paddedLectureNumber} • {answeredCount}/{QUESTIONS.length} ANSWERED
          </p>
          <h2 id="pediatric-self-assessment-title" className="mt-2 text-xl font-bold text-[#FAF8F3]">
            Clinical Concept Check
          </h2>
          <p className="mt-1 text-sm text-[#E6E8EC]">Select one response for each clinical case, then check your answers.</p>
        </div>
        <button type="button" onClick={resetQuiz} className="inline-flex min-h-11 items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold">
          <RotateCcw aria-hidden="true" className="h-4 w-4" />
          Reset Quiz
        </button>
      </header>

      <div className="grid gap-4">
        {QUESTIONS.map((question, index) => (
          <fieldset key={question.id} className="rounded-xl border border-white/10 bg-[#0B1F4D] p-4">
            <legend className="px-1 text-sm font-bold text-[#FAF8F3]">Case {index + 1}</legend>
            <p className="mb-3 text-sm leading-relaxed text-[#E6E8EC]">{question.prompt}</p>
            <div className="grid gap-2">
              {question.options.map((option) => {
                const selected = answers[question.id] === option.id;
                const isCorrect = option.id === question.correctOptionId;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      setAnswers((current) => ({ ...current, [question.id]: option.id }));
                      setChecked(false);
                    }}
                    className="min-h-11 rounded-lg border px-3 py-2 text-left text-sm leading-relaxed"
                  >
                    <span className="mr-2 font-bold text-[#C9A24B]">{option.id.toUpperCase()}.</span>
                    {option.text}
                    {checked && selected && (isCorrect
                      ? <CheckCircle2 aria-label="Correct answer" className="ml-2 inline h-4 w-4" />
                      : <XCircle aria-label="Incorrect answer" className="ml-2 inline h-4 w-4" />)}
                  </button>
                );
              })}
            </div>
          </fieldset>
        ))}
      </div>

      {checked && (
        <p className="rounded-lg border border-[#C9A24B]/40 bg-[#C9A24B]/10 p-3 text-sm text-[#FAF8F3]" role="status" aria-live="polite">
          You answered {correctCount} of {QUESTIONS.length} cases correctly. Use this review for self-study; it does not establish clinical competence.
        </p>
      )}

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
        <p className="text-sm text-[#E6E8EC]">Quiz results support self-study review and do not establish clinical competence.</p>
        <button
          type="button"
          onClick={() => setChecked(true)}
          disabled={answeredCount !== QUESTIONS.length}
          className="min-h-11 rounded-lg border px-5 py-2 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-50"
        >
          Check Answers
        </button>
      </footer>
    </section>
  );
}
