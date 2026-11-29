import React, { useEffect, useState } from 'react';
import {
  BREATHING_PHASES,
  EVENING_ROUTINE_STEPS,
  FLASHCARDS,
  INITIAL_HABITS,
  MORNING_ROUTINE_STEPS,
} from '../data/content';
import { useLocalStorage } from '../hooks/useLocalStorage';

const HABITS_STORAGE_KEY = 'biyahero_habits_v2';
const RING_CIRCUMFERENCE = 94.25;

const DEFAULT_HABITS_MAP: Record<string, boolean> = INITIAL_HABITS.reduce(
  (acc, item) => {
    acc[item.id] = item.defaultChecked;
    return acc;
  },
  {} as Record<string, boolean>
);

export function ActivitiesPage() {
  // Interactive 3D Flashcards flip state
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    FLASHCARDS.forEach((card) => {
      initial[card.id] = card.defaultFlipped;
    });
    return initial;
  });

  // Guided 4-4-4-4 Box Breathing state
  const [isBreathing, setIsBreathing] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(4);
  const [cycleCount, setCycleCount] = useState(1);

  useEffect(() => {
    if (!isBreathing) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prevSec) => {
        if (prevSec <= 1) {
          setPhaseIdx((prevIdx) => {
            const nextIdx = (prevIdx + 1) % BREATHING_PHASES.length;
            if (nextIdx === 0) {
              setCycleCount((c) => c + 1);
            }
            return nextIdx;
          });
          return 4;
        }
        return prevSec - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isBreathing]);

  const toggleBreathing = () => {
    if (isBreathing) {
      setIsBreathing(false);
    } else {
      setPhaseIdx(0);
      setSecondsLeft(4);
      setCycleCount(1);
      setIsBreathing(true);
    }
  };

  // Persistent Self-Care Checklist state
  const [checkedHabits, setCheckedHabits] = useLocalStorage<
    Record<string, boolean>
  >(HABITS_STORAGE_KEY, DEFAULT_HABITS_MAP);

  const toggleFlashcard = (id: string) => {
    setFlippedIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const toggleHabit = (id: string) => {
    setCheckedHabits((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const resetChecklist = () => {
    const cleared: Record<string, boolean> = {};
    INITIAL_HABITS.forEach((h) => {
      cleared[h.id] = false;
    });
    setCheckedHabits(cleared);
  };

  const doneCount = INITIAL_HABITS.filter((h) => checkedHabits[h.id]).length;
  const totalCount = INITIAL_HABITS.length;
  const percent = Math.round((doneCount / totalCount) * 100);
  const strokeDashoffset =
    RING_CIRCUMFERENCE - (percent / 100) * RING_CIRCUMFERENCE;

  // Exaggerated breathing geometry & phase cues
  const breathScaleClass = !isBreathing
    ? 'scale-100'
    : phaseIdx === 0 || phaseIdx === 1
    ? 'scale-[1.85]'
    : 'scale-[0.76]';

  const breathSphereColorClass = !isBreathing
    ? 'bg-primary'
    : phaseIdx === 0
    ? 'bg-primary'
    : phaseIdx === 1
    ? 'bg-secondary ring-8 ring-primary/20'
    : phaseIdx === 2
    ? 'bg-primary'
    : 'bg-surface-card border-2 border-secondary';

  const breathTextColorClass =
    isBreathing && phaseIdx === 3 ? 'text-primary' : 'text-on-primary';

  const breathCueText = !isBreathing
    ? 'Press Start to begin a 4-4-4-4 box cycle.'
    : phaseIdx === 0
    ? 'Breathe in deeply through your nose...'
    : phaseIdx === 1
    ? 'Hold gently with full lungs...'
    : phaseIdx === 2
    ? 'Exhale slowly through your mouth...'
    : 'Rest quietly before the next breath...';

  const breathRingCircumference = 2 * Math.PI * 108;

  return (
    <div className="max-w-6xl w-full mx-auto px-4 md:px-8 py-12 flex flex-col gap-12">
      {/* Part 1: Simple Stress-Relief Activities */}
      <section className="flex flex-col gap-8">
        <header className="flex flex-col gap-2">
          <span className="font-mono text-mono-sm text-primary">
            PART 1 • DECOMPRESSION
          </span>
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">
            Simple Stress-Relief Activities
          </h1>
          <p className="font-body text-body-lg text-on-surface max-w-prose text-pretty">
            How did your commute home go? Tap a flashcard to reveal calming
            guidance, or follow a slow breathing cycle.
          </p>
        </header>

        {/* Part 1A: Interactive 3D Flip FlashCards Guide */}
        <div className="flex flex-col gap-4">
          <h2 className="font-headline text-headline-md text-on-surface">
            How did your commute home go?
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
            {FLASHCARDS.map((card) => {
              const isFlipped = !!flippedIds[card.id];
              return (
                <button
                  key={card.id}
                  type="button"
                  aria-pressed={isFlipped}
                  onClick={() => toggleFlashcard(card.id)}
                  className="group perspective-1000 h-full min-h-[340px] text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary rounded-lg"
                >
                  <div
                    className={`relative w-full h-full min-h-[340px] transform-style-3d transition-transform duration-card-flip ease-card-flip ${
                      isFlipped ? 'rotate-y-180' : ''
                    }`}
                  >
                    {/* Front Face */}
                    <div className="backface-hidden absolute inset-0 bg-surface-card border border-outline-subtle group-hover:border-secondary rounded-lg p-6 shadow-sm flex flex-col justify-between gap-4">
                      <div className="flex items-center justify-between w-full">
                        <span
                          className="material-symbols-outlined text-secondary text-[24px]"
                          aria-hidden="true"
                        >
                          {card.icon}
                        </span>
                        <span className="font-mono text-mono-sm text-secondary">
                          TAP TO FLIP
                        </span>
                      </div>
                      <span className="font-headline text-headline-md text-on-surface-card">
                        {card.title}
                      </span>
                    </div>

                    {/* Back Face */}
                    <div className="backface-hidden rotate-y-180 absolute inset-0 bg-sky-blue border-2 border-secondary rounded-lg p-6 shadow-sm flex flex-col justify-between gap-2">
                      <div className="flex items-center justify-between w-full shrink-0 gap-2">
                        <span className="font-mono text-mono-sm text-primary">
                          {card.flippedHeaderLabel}
                        </span>
                        <span
                          className="material-symbols-outlined text-primary text-[18px] shrink-0"
                          aria-hidden="true"
                        >
                          flip
                        </span>
                      </div>
                      <p className="font-body text-body-md text-on-sky-blue text-pretty">
                        {card.guidance}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Part 1B: Guided Box Breathing Card + Post-Commute Routine Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Guided Box Breathing Card */}
          <article className="lg:col-span-5 bg-surface-card border border-outline-subtle rounded-lg p-6 shadow-sm flex flex-col items-center justify-between gap-5 text-center">
            <div className="flex flex-col gap-1">
              <span className="font-mono text-mono-sm text-secondary">
                {isBreathing
                  ? `4-4-4-4 BOX BREATHING • CYCLE ${cycleCount}`
                  : '4-4-4-4 BOX BREATHING'}
              </span>
              <h3 className="font-headline text-headline-md text-on-surface-card">
                Guided Breathing Circle
              </h3>
            </div>

            <div className="relative flex items-center justify-center w-60 h-60">
              {/* Outer Sanctuary Halo + Phase Progress Ring */}
              <div
                className={`absolute inset-0 rounded-full bg-sky-blue border-2 transition-transform duration-breath-cycle ease-breath-cycle ${
                  isBreathing && (phaseIdx === 0 || phaseIdx === 1)
                    ? 'scale-105 border-primary'
                    : 'scale-95 border-secondary/60'
                }`}
              />
              <svg
                className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
                viewBox="0 0 240 240"
                aria-hidden="true"
              >
                <circle
                  cx="120"
                  cy="120"
                  r="108"
                  fill="none"
                  stroke="#567C8D"
                  strokeOpacity="0.2"
                  strokeWidth="4"
                />
                {isBreathing && (
                  <circle
                    key={`${cycleCount}-${phaseIdx}`}
                    cx="120"
                    cy="120"
                    r="108"
                    fill="none"
                    stroke="#2F4156"
                    strokeWidth="5"
                    strokeDasharray={breathRingCircumference}
                    strokeDashoffset={breathRingCircumference}
                    strokeLinecap="round"
                    className="animate-breath-ring"
                  />
                )}
              </svg>

              {/* Exaggerated Scaling Breathing Sphere */}
              <div
                className={`absolute w-28 h-28 rounded-full breath-sphere-transition ${breathScaleClass} ${breathSphereColorClass}`}
              />

              {/* Crisp Stationary Text Layer */}
              <div
                aria-live="polite"
                className={`relative z-10 flex flex-col items-center justify-center pointer-events-none transition-colors duration-200 ${breathTextColorClass}`}
              >
                <span className="font-title text-title-lg">
                  {BREATHING_PHASES[phaseIdx]}
                </span>
                <span className="font-mono text-mono-sm tabular-nums">
                  {secondsLeft}s
                </span>
              </div>
            </div>

            <p className="font-body text-body-md text-secondary text-balance min-h-[24px]">
              {breathCueText}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {BREATHING_PHASES.map((phase, idx) => {
                const active = isBreathing && phaseIdx === idx;
                return (
                  <span
                    key={`${phase}-${idx}`}
                    className={`px-2.5 py-1 rounded-sm font-mono text-mono-sm transition-colors duration-100 ${
                      active
                        ? 'bg-primary text-on-primary shadow-xs'
                        : 'bg-surface text-secondary border border-outline-subtle'
                    }`}
                  >
                    {phase} 4s
                  </span>
                );
              })}
            </div>

            <button
              type="button"
              onClick={toggleBreathing}
              className="inline-flex items-center justify-center gap-2 px-8 py-2.5 rounded-full bg-secondary text-on-secondary font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-state-change hover:bg-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
            >
              <span
                className="material-symbols-outlined text-[18px]"
                aria-hidden="true"
              >
                {isBreathing ? 'stop' : 'play_arrow'}
              </span>
              <span>{isBreathing ? 'Stop Breathing' : 'Start Breathing'}</span>
            </button>
          </article>

          {/* Post-Commute Routine Reference Cards */}
          <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            {/* White Card: After Commuting to Work / Campus */}
            <article className="h-full bg-surface-card text-on-surface-card border border-outline-subtle rounded-lg p-6 shadow-sm flex flex-col gap-4">
              <header className="flex flex-col gap-1">
                <span className="font-mono text-mono-sm text-secondary">
                  MORNING ARRIVAL
                </span>
                <h3 className="font-title text-title-md text-on-surface-card">
                  Activities After Commuting to Work / Campus
                </h3>
              </header>
              <ol className="flex flex-col gap-4 font-body text-body-md text-on-surface-card">
                {MORNING_ROUTINE_STEPS.map((step, index) => (
                  <li key={step} className="flex items-start gap-2">
                    <span className="font-mono text-mono-sm text-secondary tabular-nums pt-0.5">
                      0{index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </article>

            {/* Sky Blue Card: After Commuting Back Home */}
            <article className="h-full bg-sky-blue text-on-sky-blue border border-outline-subtle rounded-lg p-6 shadow-sm flex flex-col gap-4">
              <header className="flex flex-col gap-1">
                <span className="font-mono text-mono-sm text-primary">
                  EVENING RETURN
                </span>
                <h3 className="font-title text-title-md text-on-sky-blue">
                  Activities After Commuting Back Home
                </h3>
              </header>
              <ol className="flex flex-col gap-4 font-body text-body-md text-on-sky-blue">
                {EVENING_ROUTINE_STEPS.map((step, index) => (
                  <li key={step} className="flex items-start gap-2">
                    <span className="font-mono text-mono-sm text-primary tabular-nums pt-0.5">
                      0{index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </article>
          </div>
        </div>
      </section>

      {/* Part 2: Post-Commute Self-Care Checklist */}
      <section className="bg-surface-card border border-outline-subtle rounded-lg p-6 md:p-8 shadow-sm flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-outline-subtle">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-mono-sm text-secondary">
              PART 2 • HABIT TRACKER
            </span>
            <h2 className="font-headline text-headline-md text-on-surface-card">
              Post-Commute Self-Care Checklist
            </h2>
          </div>

          <div className="flex items-center gap-4">
            {/* Circular Percentage Indicator */}
            <div className="flex items-center gap-2">
              <svg
                className="w-12 h-12 -rotate-90"
                viewBox="0 0 36 36"
                aria-hidden="true"
              >
                <circle
                  cx="18"
                  cy="18"
                  r="15"
                  fill="none"
                  stroke="#C8D9E6"
                  strokeWidth="3"
                />
                <circle
                  cx="18"
                  cy="18"
                  r="15"
                  fill="none"
                  stroke="#567C8D"
                  strokeWidth="3"
                  strokeDasharray={RING_CIRCUMFERENCE}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  className="transition-[stroke-dashoffset] duration-state-change ease-state-change"
                />
              </svg>
              <div className="flex flex-col">
                <span className="font-title text-title-md text-on-surface-card tabular-nums">
                  {doneCount} / {totalCount} Done
                </span>
                <span className="font-mono text-mono-sm text-secondary tabular-nums">
                  {percent}%
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={resetChecklist}
              className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-surface-card border border-outline text-on-surface font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-state-change hover:bg-sky-blue focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
            >
              <span>Reset Checklist</span>
            </button>
          </div>
        </div>

        <fieldset className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <legend className="sr-only">Post-commute grounding habits</legend>

          {INITIAL_HABITS.map((habit) => {
            const isChecked = !!checkedHabits[habit.id];
            return (
              <label
                key={habit.id}
                className={`flex items-center gap-4 p-4 rounded-md cursor-pointer transition-colors duration-state-change ${
                  isChecked
                    ? 'bg-sky-blue border border-secondary'
                    : 'bg-surface border border-outline-subtle hover:border-secondary'
                }`}
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => toggleHabit(habit.id)}
                  className={`w-5 h-5 rounded-sm text-secondary focus:ring-secondary focus:ring-offset-0 cursor-pointer accent-secondary shrink-0 ${
                    isChecked ? 'border-secondary' : 'border-outline'
                  }`}
                />
                <span
                  className={`font-body text-body-md ${
                    isChecked
                      ? 'text-on-sky-blue line-through opacity-80'
                      : 'text-on-surface'
                  }`}
                >
                  {habit.label}
                </span>
              </label>
            );
          })}
        </fieldset>
      </section>
    </div>
  );
}
