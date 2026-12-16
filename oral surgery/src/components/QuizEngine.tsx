import React, { useState } from 'react';
import { Card } from './UI';

const QUIZ = [
  { q:'Which is the most common site of mandibular fracture?', options:['Angle','Condyle','Body','Symphysis / Parasymphysis'], answer:1,
    explain:'The condyle accounts for 29.1% of mandibular fractures — the single most common site. The angle is second at 24.5%, symphysis/parasymphysis third at 22%, and body fourth at 16%.' },
  { q:'Which plain radiographic view best demonstrates medial / lateral displacement of the condylar head?', options:['Orthopantomogram (OPG)','Postero-anterior (PA) mandible','Reverse Towne view (30°)','Lateral oblique view'], answer:2,
    explain:'The Reverse Towne view (30°) is used specifically to assess medial / lateral displacement of the condylar head and subcondylar fractures.' },
  { q:"Coleman's sign — a sublingual hematoma — is classically described as:", options:['Pathognomonic for mandibular fracture','A sign of TMJ ankylosis','Indicative of a Le Fort I fracture','A late complication of ORIF'], answer:0,
    explain:"Ecchymosis / sublingual hematoma of the floor of the mouth (Coleman's sign) is classically pathognomonic for mandibular fracture." },
  { q:'A comminuted mandibular fracture with a continuity defect is best managed with:', options:["Load-sharing miniplates along Champy's line",'A load-bearing rigid reconstruction plate','Closed reduction with MMF alone','Arch bars and elastic traction'], answer:1,
    explain:'Load-bearing osteosynthesis (locking non-compression reconstruction plates) carries 100% of the functional load and is indicated for defect fractures, comminuted fractures and severely atrophic mandibles.' },
  { q:'In paediatric mandibular fractures, the most commonly involved site is:', options:['Angle (40–70%)','Condyle (40–70%)','Symphysis (40–70%)','Coronoid (40–70%)'], answer:1,
    explain:'The condyle is the most common paediatric mandibular fracture site (40–70%) and is a primary growth centre.' },
];

export const QuizEngine: React.FC<{ lectureNumber: number; onFinish?: (score: number) => void }> = ({ lectureNumber, onFinish }) => {
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [locked, setLocked] = useState(false);
  const [answers, setAnswers] = useState<any[]>([]);
  const [done, setDone] = useState(false);

  const q = QUIZ[idx];
  const score = answers.filter((a) => a.correct).length;
  const answeredCount = Math.min(QUIZ.length, idx + (picked === null ? 0 : 1));
  const choose = (i: number) => { if (!locked) setPicked(i); };
  const lock = () => {
    if (picked === null || locked) return;
    setLocked(true);
    const newAnswers = [...answers, { idx, picked, correct: picked === q.answer }];
    setAnswers(newAnswers);
    if (idx === QUIZ.length - 1 && onFinish) {
      onFinish(newAnswers.filter((a) => a.correct).length);
    }
  };
  const next = () => {
    if (idx < QUIZ.length - 1) { setIdx(idx + 1); setPicked(null); setLocked(false); }
    else { setDone(true); }
  };
  const restart = () => { setIdx(0); setPicked(null); setLocked(false); setAnswers([]); setDone(false); };

  if (done) {
    const pct = Math.round((score / QUIZ.length) * 100);
    const perfect = score === QUIZ.length;
    return (
      <div className="quiz-section mx-auto w-full max-w-[1200px] anim-in space-y-6">
        <div className="text-center">
          <p className="m-0 text-xs font-bold tracking-[0.12em] text-[#C9A24B]">SELF-ASSESSMENT • LECTURE {String(lectureNumber).padStart(2, '0')} • {QUIZ.length}/{QUIZ.length} ANSWERED</p>
          <h2 className="mt-2 text-2xl font-extrabold text-[#FAF8F3]">Clinical Concept Check</h2>
        </div>
        <Card className="p-8 md:p-12 text-center">
          <div className={`mx-auto w-28 h-28 rounded-full flex items-center justify-center text-4xl font-extrabold ${
            perfect ? 'bg-[#C9A24B] text-[#0B1F4D] pulse-gold' : 'bg-[#071433] text-[#FAF8F3]'
          }`}>{pct}%</div>
          <h3 className="mt-6 font-extrabold text-2xl text-[#FAF8F3]">
            {perfect ? 'Outstanding — flawless.' : pct >= 60 ? 'Solid work.' : 'Keep revising.'}
          </h3>
          <p className="mt-2 text-[#E6E8EC] text-sm">
            You answered <strong className="text-[#C9A24B]">{score}</strong> of <strong className="text-[#FAF8F3]">{QUIZ.length}</strong> questions correctly.
          </p>
          <div className="mt-8 grid sm:grid-cols-5 gap-2 max-w-lg mx-auto">
            {QUIZ.map((_, i) => {
              const a = answers[i];
              const ok = a && a.correct;
              return (
                <div key={i} className={`rounded-xl py-3 text-xs font-extrabold border ${
                  ok ? 'bg-[#071433] border-[#C9A24B] text-[#FAF8F3]' : 'bg-[#2B171B] border-[#D97757] text-[#F2B69F]'
                }`}>
                  Q{i + 1}<div className="text-[10px] mt-0.5">{ok ? '✓' : '✕'}</div>
                </div>
              );
            })}
          </div>
          <button onClick={restart} className="mt-8 px-7 py-3.5 rounded-xl border border-[#C9A24B] bg-[#071433] text-[#C9A24B] font-bold text-sm hover:bg-[#1B3A8C] transition-colors">
            Reset Quiz
          </button>
        </Card>
      </div>
    );
  }

  return (
    <div className="quiz-section mx-auto w-full max-w-[1200px] anim-in space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="m-0 text-xs font-bold tracking-[0.12em] text-[#C9A24B]">SELF-ASSESSMENT • LECTURE {String(lectureNumber).padStart(2, '0')} • {answeredCount}/{QUIZ.length} ANSWERED</p>
          <h2 className="mt-2 text-2xl font-extrabold text-[#FAF8F3]">Clinical Concept Check</h2>
        </div>
        <button type="button" onClick={restart} className="rounded-lg border border-[#C9A24B] bg-[#071433] px-4 py-2 text-sm font-bold text-[#C9A24B] hover:bg-[#1B3A8C]">Reset Quiz</button>
      </div>
      <Card className="lab-card p-6 md:p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="flex-1 h-2 rounded-full bg-[#E6E8EC] overflow-hidden">
            <div className="h-full bg-[#C9A24B] rounded-full transition-all duration-500"
              style={{ width: `${((idx + (locked ? 1 : 0)) / QUIZ.length) * 100}%` }} />
          </div>
          <span className="text-sm font-bold text-[#E6E8EC] whitespace-nowrap">{idx + 1} / {QUIZ.length}</span>
        </div>
        <h3 className="font-extrabold text-lg md:text-xl text-[#FAF8F3] leading-snug">{q.q}</h3>
        <div className="mt-5 space-y-2.5">
          {q.options.map((opt, i) => {
            const isPicked = picked === i;
            const isAnswer = i === q.answer;
            let cls = 'border-[rgba(230,232,236,0.22)] bg-[#071433] text-[#FAF8F3] hover:border-[#1B3A8C] hover:bg-[#1B3A8C]';
            if (!locked && isPicked) cls = 'border-[#C9A24B] bg-[#C9A24B] text-[#0B1F4D] font-bold ring-1 ring-[#C9A24B]/40';
            if (locked && isAnswer) cls = 'border-[#C9A24B] bg-[#071433] text-[#FAF8F3] ring-2 ring-[#C9A24B]';
            if (locked && isPicked && !isAnswer) cls = 'border-[#D97757] bg-[#2B171B] text-[#F2B69F] ring-1 ring-[#D97757]/40';
            return (
              <button key={i} type="button" aria-pressed={isPicked} onClick={() => choose(i)} disabled={locked}
                className={`w-full min-w-0 text-left rounded-xl border px-4 py-3.5 text-sm flex items-center gap-3 transition-all ${cls} ${locked ? 'cursor-default' : 'cursor-pointer'}`}>
                <span className={`shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-sm font-extrabold ${
                  locked && isAnswer ? 'bg-[#C9A24B] text-[#0B1F4D]'
                  : locked && isPicked ? 'bg-[#D97757] text-[#0B1F4D]'
                  : isPicked ? 'bg-[#C9A24B] text-[#0B1F4D]'
                  : 'bg-[#0B1F4D] text-[#E6E8EC]'
                }`}>{String.fromCharCode(65 + i)}</span>
                <span className="text-sm font-semibold text-[#FAF8F3]">{opt}</span>
                {locked && isAnswer && <span className="ml-auto text-sm font-extrabold text-[#C9A24B]">✓</span>}
                {locked && isPicked && !isAnswer && <span className="ml-auto text-sm font-extrabold text-[#D97757]">✕</span>}
              </button>
            );
          })}
        </div>
        {locked && (
          <div className={`mt-5 rounded-2xl border p-5 anim-in ${
            picked === q.answer ? 'border-[#C9A24B] bg-[#071433]' : 'border-[#D97757] bg-[#2B171B]'
          }`}>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">{picked === q.answer ? '🎉' : '📘'}</span>
              <span className={`font-extrabold text-sm ${picked === q.answer ? 'text-[#C9A24B]' : 'text-[#D97757]'}`}>
                {picked === q.answer ? 'Correct' : 'Explanation'}
              </span>
            </div>
            <p className="text-sm text-[#E6E8EC] leading-relaxed">{q.explain}</p>
          </div>
        )}
        <div className="mt-6 flex justify-end">
          {!locked ? (
            <button onClick={lock} disabled={picked === null}
              className={`px-6 py-3 rounded-xl font-bold text-sm transition-all shadow-[0_6px_24px_-8px_rgba(11,31,77,0.18)] ${
                picked !== null ? 'bg-[#C9A24B] text-[#0B1F4D] hover:bg-[#D9B664]' : 'bg-[#071433] text-[#E6E8EC]/55 border border-[#E6E8EC]/15 cursor-not-allowed shadow-none'
              }`}>Check Answer</button>
          ) : (
            <button onClick={next} className="px-6 py-3 rounded-xl bg-[#C9A24B] text-[#0B1F4D] font-bold text-sm hover:bg-[#D9B664] transition-all shadow-[0_6px_24px_-8px_rgba(11,31,77,0.18)]">
              {idx < QUIZ.length - 1 ? 'Next question →' : 'Check Answers'}
            </button>
          )}
        </div>
      </Card>
      <p className="m-0 text-sm text-[#E6E8EC]">Quiz results support self-study review and do not establish clinical competence.</p>
    </div>
  );
};
