import React, { useState } from 'react';
import { LectureClassification } from './LectureClassification';
import { LectureExam } from './LectureExam';
import { LectureManagement } from './LectureManagement';
import { LectureSpecial } from './LectureSpecial';
import { DiagnosticSimulator } from './DiagnosticSimulator';
import { QuizEngine } from './QuizEngine';
import { Card, Pill } from './UI';

export const Lecture2: React.FC<{ giveXp: (key: string, amount: number) => void }> = ({ giveXp }) => {
  const [subTab, setSubTab] = useState('intro');
  const scrollToSection = (id: string) => {
    setSubTab(id);
    document.getElementById(`foundation2-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-6">
      {/* Sub navigation for Lecture 2 */}
      <div role="navigation" aria-label="Foundation 02 sections" className="flex gap-2 overflow-x-auto thin-scroll pb-2 border-b border-[#E6E8EC]/20">
        {[
          { id: 'intro', label: 'Foundation Overview' },
          { id: 'class', label: 'Classification System' },
          { id: 'exam', label: 'Clinical Exam & Imaging' },
          { id: 'mgmt', label: 'Fracture Management' },
          { id: 'special', label: 'Special Cases' },
          { id: 'sim', label: 'Clinical Case & Diagnostic Labs' },
          { id: 'quiz', label: 'Self-Assessment' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={subTab === item.id}
            onClick={() => scrollToSection(item.id)}
            className={`px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
              subTab === item.id ? 'bg-[#C9A24B] text-[#0B1F4D] shadow-md' : 'bg-[#071433] text-[#FAF8F3] border border-[#E6E8EC]/20 hover:border-[#1B3A8C]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div id="foundation2-intro" className="anim-in space-y-6 scroll-mt-24">
          <div className="rounded-2xl border border-[#E6E8EC]/20 bg-[#071433] p-6">
            <p className="m-0 text-xs font-bold tracking-[0.12em] text-[#C9A24B]">5TH-YEAR CURRICULUM • ORAL &amp; MAXILLOFACIAL SURGERY • FOUNDATION 02</p>
            <h2 className="mt-3 text-2xl sm:text-3xl font-extrabold text-[#FAF8F3]">Classification System — Mandibular Fractures</h2>
            <p className="mt-2 text-sm text-[#E6E8EC]">Recognize mandibular fracture patterns and connect classification to clinical examination, imaging, and treatment planning.</p>
          </div>
          <Card className="overflow-hidden">
            <div className="grid md:grid-cols-5">
              <div className="md:col-span-3 p-6 md:p-8">
                <Pill tone="gold">HIGH-YIELD</Pill>
                <h3 className="mt-4 font-extrabold text-xl md:text-2xl text-[#FAF8F3] leading-snug">
                  The mandible is the most frequently fractured facial bone after the nasal bones.
                </h3>
                <p className="mt-3 text-[#E6E8EC] text-sm md:text-base leading-relaxed">
                  The majority of adult mandible fractures are related to interpersonal violence — most frequently in men aged 18 to 24 years old. Men show a fourfold higher incidence of mandibular fractures, with nearly 50% arising from assault.
                </p>
              </div>
              <div className="md:col-span-2 bg-[#071433] text-[#FAF8F3] p-6 md:p-8 flex flex-col justify-center">
                <div className="font-ar text-[#C9A24B] text-2xl mb-2">دقة الأسنان</div>
                <div className="h-px bg-[#C9A24B]/40 mb-5" />
                <div className="text-[11px] font-bold tracking-[0.2em] text-[#C9A24B] uppercase mb-3">Aim of treatment</div>
                <p className="text-sm leading-relaxed text-[#E6E8EC]">
                  Restore <span className="text-[#C9A24B] font-semibold"> function</span> — namely both occlusion and pain-free normal movements of both TMJs.
                </p>
              </div>
            </div>
          </Card>
          <div className="flex justify-end">
            <button onClick={() => scrollToSection('class')} className="px-6 py-3 rounded-xl bg-[#C9A24B] text-[#0B1F4D] font-bold text-sm hover:bg-[#D9B664] transition-colors shadow-md">
              Continue to classification →
            </button>
          </div>
      </div>

      <section id="foundation2-class" className="scroll-mt-24"><LectureClassification /></section>
      <section id="foundation2-exam" className="scroll-mt-24"><LectureExam /></section>
      <section id="foundation2-mgmt" className="scroll-mt-24"><LectureManagement /></section>
      <section id="foundation2-special" className="scroll-mt-24"><LectureSpecial /></section>
      <section id="foundation2-sim" className="scroll-mt-24"><DiagnosticSimulator onScore={() => giveXp('sim-complete', 50)} /></section>
      <section id="foundation2-quiz" className="scroll-mt-24"><QuizEngine lectureNumber={2} onFinish={(score) => giveXp('quiz-complete', score * 20)} /></section>
    </div>
  );
};
