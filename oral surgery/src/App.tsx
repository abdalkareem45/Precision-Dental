import { lazy, Suspense, useState } from 'react';
import LegacyApp from './LegacyApp';

const StudioApp = lazy(() => import('./StudioApp'));

type Collection = 'foundations' | 'studio';

function initialCollection(): Collection {
  return /^#lecture-[1-7]$/.test(window.location.hash) ? 'studio' : 'foundations';
}

export default function App() {
  const [collection, setCollection] = useState<Collection>(initialCollection);

  const selectCollection = (next: Collection) => {
    if (next === 'studio' && !/^#lecture-[1-7]$/.test(window.location.hash)) {
      window.location.hash = 'lecture-1';
    } else if (next === 'foundations' && /^#lecture-[1-7]$/.test(window.location.hash)) {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
    }

    setCollection(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#FAF8F3] text-[#0B1F4D]">
      <header className="border-b border-[#D5D9E2] bg-white px-4 py-5 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#1B3A8C]">
              Precision Dental · Oral Surgery
            </p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Lectures &amp; Interactive Studio
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Continue with the foundational fracture lectures or explore seven interactive
              lectures with 2D labs, 3D models, and clinical quizzes.
            </p>
          </div>

          <div
            role="group"
            aria-label="Choose an Oral Surgery lecture collection"
            className="flex min-w-0 gap-2 overflow-x-auto pb-1"
          >
            <button
              type="button"
              aria-pressed={collection === 'foundations'}
              onClick={() => selectCollection('foundations')}
              className="shrink-0 rounded-xl border-2 border-[#1B3A8C] px-4 py-2.5 text-left text-sm font-bold transition-colors aria-pressed:bg-[#1B3A8C] aria-pressed:text-white"
            >
              <span className="block">Foundational lectures</span>
              <span className="mt-0.5 block text-xs font-medium opacity-80">2 lectures</span>
            </button>
            <button
              type="button"
              aria-pressed={collection === 'studio'}
              onClick={() => selectCollection('studio')}
              className="shrink-0 rounded-xl border-2 border-[#1B3A8C] px-4 py-2.5 text-left text-sm font-bold transition-colors aria-pressed:bg-[#1B3A8C] aria-pressed:text-white"
            >
              <span className="block">Interactive studio</span>
              <span className="mt-0.5 block text-xs font-medium opacity-80">7 lectures</span>
            </button>
          </div>
        </div>
      </header>

      {collection === 'foundations' ? (
        <LegacyApp />
      ) : (
        <Suspense
          fallback={
            <div className="mx-auto max-w-7xl px-4 py-12 text-center" role="status" aria-live="polite">
              Loading the interactive studio…
            </div>
          }
        >
          <StudioApp />
        </Suspense>
      )}
    </div>
  );
}
