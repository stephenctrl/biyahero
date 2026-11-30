import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  MOOD_OPTIONS,
  REFLECTION_SCALE_OPTIONS,
  REFLECTION_STATEMENTS,
  STRESS_LEVELS,
  TIME_OF_DAY_OPTIONS,
} from '../data/content';
import { useCheckIns } from '../hooks/useCheckIns';
import type { CheckInEntry, TimeOfDay } from '../types';

const DEFAULT_REFLECTION_SCORES: Record<number, number> = {
  1: 3,
  2: 3,
  3: 3,
  4: 3,
  5: 3,
};

function getEmpatheticConfirmation(stressScore: number): {
  headline: string;
  body: string;
} {
  if (stressScore <= 2) {
    return {
      headline: 'Check-in saved — steady arrival.',
      body: 'You made it back with calmer energy today. Protect this gentle pace and enjoy the rest of your day.',
    };
  }
  if (stressScore === 3) {
    return {
      headline: 'Check-in saved — steady through the strain.',
      body: 'Noticeable pressure still takes a toll. Drink a glass of water and give yourself a few quiet minutes before tackling anything else.',
    };
  }
  return {
    headline: 'Check-in saved — you are off the road now.',
    body: "Today's commute asked a lot from your mind and body, and your exhaustion makes complete sense. Please slow down—nothing else needs your urgency right this second.",
  };
}

export function CheckInPage() {
  const { user, openAuthModal, signOut } = useAuth();
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('Evening');
  const [selectedMood, setSelectedMood] = useState<string>('Light / Okay');
  const [moodNote, setMoodNote] = useState<string>('');
  const [stressLevel, setStressLevel] = useState<number>(3);
  const [stressDriver, setStressDriver] = useState<string>('');
  const [reflectionScores, setReflectionScores] =
    useState<Record<number, number>>(DEFAULT_REFLECTION_SCORES);
  const [lastSubmittedStress, setLastSubmittedStress] = useState<number | null>(
    null
  );
  const [isHistoryExpanded, setIsHistoryExpanded] = useState<boolean>(false);

  useEffect(() => {
    setLastSubmittedStress(null);
  }, [user?.userId]);

  const {
    checkIns: savedHistory,
    isLoading: isHistoryLoading,
    isSaving,
    errorMessage,
    createCheckIn,
    deleteCheckIn,
  } = useCheckIns();

  const handleReflectionChange = (statementId: number, value: number) => {
    setReflectionScores((prev) => ({
      ...prev,
      [statementId]: value,
    }));
    setLastSubmittedStress(null);
  };

  const handleSaveCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;

    const now = new Date();
    const formatted = now.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });

    const newEntry: CheckInEntry = {
      id: `checkin-${Date.now()}`,
      timeOfDay,
      mood: selectedMood,
      moodNote: moodNote.trim(),
      stressLevel,
      stressDriver: stressDriver.trim(),
      likertScores: { ...reflectionScores },
      savedAt: formatted,
    };

    const ok = await createCheckIn(newEntry);
    if (!ok) return;

    setLastSubmittedStress(stressLevel);
    setMoodNote('');
    setStressDriver('');
  };

  const handleDeleteEntry = async (id: string) => {
    await deleteCheckIn(id);
  };

  const confirmation =
    lastSubmittedStress !== null
      ? getEmpatheticConfirmation(lastSubmittedStress)
      : null;

  return (
    <div className="max-w-4xl w-full mx-auto px-4 md:px-8 py-12 flex flex-col gap-8">
      {/* Page Header */}
      <header className="flex flex-col gap-2">
        <span className="font-label text-label-sm text-primary">
          Post-Commute Wellness Tracker
        </span>
        <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">
          Mental Health Check-In
        </h1>
        <p className="font-body text-body-lg text-on-surface max-w-prose text-pretty">
          Notice how your body and mind arrived today. There are no wrong
          answers — only honest data to help you decompress.
        </p>
      </header>

      <form onSubmit={handleSaveCheckIn} className="flex flex-col gap-8">
        {/* Section A: Daily Mood Tracker */}
        <section className="bg-surface-card border border-outline-subtle rounded-lg p-6 md:p-8 shadow-sm flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="font-mono text-mono-sm text-secondary">
                SECTION A
              </span>
              <h2 className="font-headline text-headline-md text-on-surface-card">
                Daily Mood Tracker
              </h2>
            </div>

            {/* Segmented Pill Selector */}
            <div
              role="group"
              aria-label="Time of day"
              className="inline-flex p-1 rounded-full bg-surface border border-outline-subtle self-start min-w-0"
            >
              {TIME_OF_DAY_OPTIONS.map((option) => {
                const isSelected = timeOfDay === option;
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      setTimeOfDay(option);
                      setLastSubmittedStress(null);
                    }}
                    className={`px-2.5 sm:px-4 py-1 rounded-full font-label text-label-sm sm:text-label-lg whitespace-nowrap shrink-0 transition-colors duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary ${
                      isSelected
                        ? 'bg-secondary text-on-secondary'
                        : 'text-on-surface hover:text-secondary'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 6 Selectable Emoji Mood Cards */}
          <div
            className="grid grid-cols-2 sm:grid-cols-3 gap-4"
            role="radiogroup"
            aria-label="Select your current mood"
          >
            {MOOD_OPTIONS.map((mood) => {
              const isSelected = selectedMood === mood.label;
              return (
                <button
                  key={mood.label}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => {
                    setSelectedMood(mood.label);
                    setLastSubmittedStress(null);
                  }}
                  className={`flex flex-col items-center justify-center gap-2 p-4 rounded-lg text-center transition-colors duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary ${
                    isSelected
                      ? 'border-2 border-secondary bg-sky-blue text-on-sky-blue'
                      : 'border border-outline-subtle bg-surface text-on-surface hover:border-secondary'
                  }`}
                >
                  <span className="text-[30px] leading-none" aria-hidden="true">
                    {mood.emoji}
                  </span>
                  <span className="font-label text-label-lg">{mood.label}</span>
                </button>
              );
            })}
          </div>

          {/* Compact Quick Note Input */}
          <label className="flex flex-col gap-1 w-full">
            <span className="font-label text-label-lg text-on-surface-card">
              Quick note
            </span>
            <input
              type="text"
              value={moodNote}
              onChange={(e) => {
                setMoodNote(e.target.value);
                setLastSubmittedStress(null);
              }}
              placeholder="Jot a quick note about how you feel..."
              className="w-full rounded-md bg-surface border border-outline-subtle px-4 py-2 font-body text-body-md text-on-surface placeholder:text-primary/60 focus:border-secondary focus:ring-1 focus:ring-secondary focus:outline-none transition-colors duration-state-change"
            />
          </label>
        </section>

        {/* Section B: Stress Level Assessment Scale (1–5) */}
        <section className="bg-surface-card border border-outline-subtle rounded-lg p-6 md:p-8 shadow-sm flex flex-col gap-6">
          <div>
            <span className="font-mono text-mono-sm text-secondary">
              SECTION B
            </span>
            <h2 className="font-headline text-headline-md text-on-surface-card">
              Stress Level
            </h2>
            <p className="font-body text-body-md text-secondary mt-1">
              How intense does your stress feel right after the commute?
            </p>
          </div>

          <div
            className="grid grid-cols-1 sm:grid-cols-5 gap-2"
            role="radiogroup"
            aria-label="Stress level from 1 to 5"
          >
            {STRESS_LEVELS.map((item) => {
              const isSelected = stressLevel === item.level;
              return (
                <button
                  key={item.level}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => {
                    setStressLevel(item.level);
                    setLastSubmittedStress(null);
                  }}
                  className={`p-4 rounded-md flex sm:flex-col items-center sm:justify-center gap-2 sm:gap-1 text-left sm:text-center transition-colors duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary ${
                    isSelected
                      ? 'border-2 border-primary bg-secondary text-on-secondary'
                      : 'border border-outline-subtle bg-surface text-on-surface hover:border-secondary'
                  }`}
                >
                  <span className="font-title text-title-lg tabular-nums shrink-0">
                    {item.level}
                  </span>
                  <span
                    className={`font-label text-label-sm text-pretty ${
                      isSelected ? 'text-on-secondary' : 'text-secondary'
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>

          <label className="flex flex-col gap-1 w-full">
            <span className="font-label text-label-lg text-on-surface-card">
              What is one thing driving your stress today?
            </span>
            <div className="relative flex items-center">
              <span
                className="material-symbols-outlined absolute left-3 text-primary text-[20px] pointer-events-none"
                aria-hidden="true"
              >
                edit_note
              </span>
              <input
                type="text"
                value={stressDriver}
                onChange={(e) => {
                  setStressDriver(e.target.value);
                  setLastSubmittedStress(null);
                }}
                placeholder="e.g., Two-hour queue at the terminal, heavy rain, crowded bus..."
                className="w-full rounded-md bg-surface border border-outline-subtle pl-10 pr-4 py-2 font-body text-body-md text-on-surface placeholder:text-primary/60 focus:border-secondary focus:ring-1 focus:ring-secondary focus:outline-none transition-colors duration-state-change"
              />
            </div>
          </label>
        </section>

        {/* Section C: Post-Commute Reflection */}
        <section className="bg-surface-card border border-outline-subtle rounded-lg p-6 md:p-8 shadow-sm flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <span className="font-mono text-mono-sm text-secondary">
                SECTION C
              </span>
              <h2 className="font-headline text-headline-md text-on-surface-card">
                Post-Commute Reflection
              </h2>
            </div>
            <span className="font-label text-label-sm text-secondary">
              Choose Disagree, Somewhat, or Agree
            </span>
          </div>

          <div className="flex flex-col divide-y divide-outline-subtle">
            {REFLECTION_STATEMENTS.map((statement) => {
              const currentVal =
                reflectionScores[statement.id] ?? statement.defaultValue;
              return (
                <div
                  key={statement.id}
                  className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <p className="font-body text-body-md text-on-surface-card max-w-lg text-pretty">
                    {statement.text}
                  </p>
                  <div
                    className="inline-flex p-1 rounded-full bg-surface border border-outline-subtle gap-1 shrink-0 self-start md:self-auto"
                    role="radiogroup"
                    aria-label={statement.text}
                  >
                    {REFLECTION_SCALE_OPTIONS.map((option) => {
                      const isSelected = currentVal === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          onClick={() =>
                            handleReflectionChange(statement.id, option.value)
                          }
                          className={`px-3.5 py-2 rounded-full font-label text-label-sm whitespace-nowrap shrink-0 transition-colors duration-state-change focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary ${
                            isSelected
                              ? 'bg-primary text-on-primary shadow-xs'
                              : 'text-on-surface hover:bg-sky-blue hover:text-on-sky-blue'
                          }`}
                        >
                          {option.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {confirmation && (
            <div
              role="status"
              aria-live="polite"
              className="rounded-md bg-sky-blue border border-secondary p-4 flex items-start gap-2 text-on-sky-blue"
            >
              <span
                className="material-symbols-outlined text-primary text-[22px] shrink-0 mt-0.5"
                aria-hidden="true"
              >
                check_circle
              </span>
              <div className="flex flex-col gap-1">
                <span className="font-title text-title-md text-on-sky-blue">
                  {confirmation.headline}
                </span>
                <p className="font-body text-body-md text-on-sky-blue text-pretty">
                  {confirmation.body}
                </p>
              </div>
            </div>
          )}

          {errorMessage && (
            <p
              role="alert"
              className="font-body text-body-md text-primary bg-sky-blue border border-secondary rounded-md px-4 py-2"
            >
              {errorMessage}
            </p>
          )}

          <div className="flex items-center justify-end pt-2">
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-primary text-on-primary font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-state-change ease-state-change hover:bg-secondary disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <span>{isSaving ? 'Saving...' : 'Save Check-In'}</span>
            </button>
          </div>
        </section>
      </form>

      {/* Collapsible Recent Check-In History */}
      <section className="bg-surface-card border border-outline-subtle rounded-lg p-6 shadow-sm flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <h2 className="font-headline text-headline-md text-on-surface-card">
                Recent Check-In History
              </h2>
              <span className="font-mono text-mono-sm text-secondary tabular-nums">
                {savedHistory.length}{' '}
                {savedHistory.length === 1 ? 'ENTRY' : 'ENTRIES'}
              </span>
            </div>
            <p className="font-body text-body-md text-secondary">
              {user
                ? `Private history for @${user.username}`
                : 'Guest history • Saved privately in this browser'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {user ? (
              <button
                type="button"
                onClick={signOut}
                className="px-4 py-2 rounded-full bg-surface border border-outline-subtle text-on-surface font-label text-label-sm whitespace-nowrap shrink-0 hover:bg-sky-blue transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
              >
                Use Guest Mode
              </button>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="px-4 py-2 rounded-full bg-surface border border-outline-subtle text-on-surface font-label text-label-sm whitespace-nowrap shrink-0 hover:bg-sky-blue transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
              >
                Sign In for Private Sync
              </button>
            )}

            {savedHistory.length > 0 && (
              <button
                type="button"
                aria-expanded={isHistoryExpanded}
                onClick={() => setIsHistoryExpanded((prev) => !prev)}
                className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-surface border border-outline-subtle text-on-surface font-label text-label-sm whitespace-nowrap shrink-0 hover:bg-sky-blue transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
              >
                <span>{isHistoryExpanded ? 'Hide History' : 'View History'}</span>
                <span
                  className="material-symbols-outlined text-[18px]"
                  aria-hidden="true"
                >
                  {isHistoryExpanded ? 'expand_less' : 'expand_more'}
                </span>
              </button>
            )}
          </div>
        </div>

        {isHistoryLoading ? (
          <p className="font-body text-body-md text-secondary pt-2 border-t border-outline-subtle">
            Loading your private check-in history...
          </p>
        ) : savedHistory.length === 0 ? (
          <p className="font-body text-body-md text-secondary pt-2 border-t border-outline-subtle">
            No saved check-ins yet. Submit a check-in above to save your first
            private entry.
          </p>
        ) : (
          isHistoryExpanded && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-outline-subtle">
              {savedHistory.map((entry) => {
                const stressInfo = STRESS_LEVELS.find(
                  (s) => s.level === entry.stressLevel
                );
                return (
                  <article
                    key={entry.id}
                    className="bg-surface border border-outline-subtle rounded-md p-4 flex flex-col justify-between gap-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-col gap-1">
                        <span className="font-mono text-mono-sm text-secondary tabular-nums">
                          {entry.timeOfDay.toUpperCase()} • {entry.savedAt}
                        </span>
                        <h3 className="font-title text-title-md text-on-surface">
                          {entry.mood} · Stress {entry.stressLevel}/5
                        </h3>
                        {stressInfo && (
                          <span className="font-label text-label-sm text-secondary">
                            {stressInfo.label}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteEntry(entry.id)}
                        aria-label="Delete check-in entry"
                        className="inline-flex items-center justify-center w-9 h-9 rounded-full text-secondary hover:bg-sky-blue hover:text-primary transition-colors shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                      >
                        <span
                          className="material-symbols-outlined text-[18px]"
                          aria-hidden="true"
                        >
                          delete
                        </span>
                      </button>
                    </div>

                    {(entry.moodNote || entry.stressDriver) && (
                      <div className="flex flex-col gap-1 pt-1 border-t border-outline-subtle">
                        {entry.moodNote && (
                          <p className="font-body text-body-md text-on-surface text-pretty">
                            “{entry.moodNote}”
                          </p>
                        )}
                        {entry.stressDriver && (
                          <p className="font-label text-label-sm text-secondary">
                            Driver: {entry.stressDriver}
                          </p>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )
        )}
      </section>
    </div>
  );
}
