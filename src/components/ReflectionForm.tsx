import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  Pencil,
  RotateCcw,
} from 'lucide-react';
import {
  AVAILABLE_YEARS,
  countFilledReflectionFields,
  ReflectionInput,
} from '../types/yearmark';

interface ReflectionFormProps {
  reflection: ReflectionInput;
  currentStep: number;
  lastSavedAt: string | null;
  isEditingExisting: boolean;
  isGenerating: boolean;
  generationError: string | null;
  onChangeReflection: (next: ReflectionInput) => void;
  onStepChange: (step: number) => void;
  onGenerate: () => void;
  onRequestClearDraft: () => void;
  onBackHome: () => void;
}

const STEPS = [
  { id: 0, shortLabel: 'Basics', title: 'Begin your Yearmark' },
  { id: 1, shortLabel: 'Highlights', title: 'Achievements & moments' },
  { id: 2, shortLabel: 'Growth', title: 'Challenges & lessons' },
  { id: 3, shortLabel: 'Perspective', title: 'Gratitude & looking ahead' },
  { id: 4, shortLabel: 'Review', title: 'Review your reflections' },
] as const;

const MAX_NAME_LENGTH = 80;
const MAX_FIELD_LENGTH = 2000;

export const ReflectionForm: React.FC<ReflectionFormProps> = ({
  reflection,
  currentStep,
  lastSavedAt,
  isEditingExisting,
  isGenerating,
  generationError,
  onChangeReflection,
  onStepChange,
  onGenerate,
  onRequestClearDraft,
  onBackHome,
}) => {
  const [validationNotice, setValidationNotice] = useState<string | null>(null);

  const filledCount = countFilledReflectionFields(reflection);
  const progressPercent = Math.round(((currentStep + 1) / STEPS.length) * 100);

  const updateField = <K extends keyof ReflectionInput>(
    key: K,
    value: ReflectionInput[K]
  ) => {
    if (validationNotice) setValidationNotice(null);
    onChangeReflection({
      ...reflection,
      [key]: value,
    });
  };

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) {
      onStepChange(currentStep + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      onStepChange(currentStep - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      onBackHome();
    }
  };

  const handleTriggerGenerate = () => {
    if (filledCount === 0) {
      setValidationNotice(
        'Please share at least one reflection before generating your Yearmark so your story is rooted in your own experiences.'
      );
      return;
    }
    setValidationNotice(null);
    onGenerate();
  };

  const formattedSavedTime = lastSavedAt
    ? new Date(lastSavedAt).toLocaleTimeString([], {
        hour: 'numeric',
        minute: '2-digit',
      })
    : null;

  const reviewItems: {
    label: string;
    value: string;
    stepIndex: number;
  }[] = [
    {
      label: 'Biggest achievement',
      value: reflection.biggestAchievement,
      stepIndex: 1,
    },
    {
      label: 'Memorable moments',
      value: reflection.memorableMoments,
      stepIndex: 1,
    },
    {
      label: 'Biggest challenge',
      value: reflection.biggestChallenge,
      stepIndex: 2,
    },
    {
      label: 'Lessons learned',
      value: reflection.lessonsLearned,
      stepIndex: 2,
    },
    {
      label: 'Gratitude',
      value: reflection.gratitude,
      stepIndex: 3,
    },
    {
      label: 'Looking ahead',
      value: reflection.lookingAhead,
      stepIndex: 3,
    },
  ];

  if (isGenerating) {
    return (
      <section className="min-h-[calc(100vh-4rem)] bg-[#F4F1E8] flex items-center justify-center px-5 py-16">
        <div className="max-w-lg w-full rounded-2xl bg-white border border-[#26382D]/10 p-9 sm:p-12 text-center animate-fade-up">
          <div className="mx-auto w-12 h-12 rounded-full bg-[#E4ECE0] flex items-center justify-center text-[#164B36]">
            <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
          </div>
          <p className="mt-6 text-[12px] font-semibold tracking-[0.06em] text-[#9B7440]">
            COMPOSING YOUR EDITION
          </p>
          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#164B36] tracking-tight">
            Preparing your {reflection.year} Yearmark
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-[#26382D]/75">
            Gathering your reflections into a calm, personal year-in-review story. Everything stays
            privately on your device.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-[calc(100vh-4rem)] bg-[#F4F1E8] py-10 sm:py-14 lg:py-16">
      <div className="max-w-3xl mx-auto px-5 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 text-[13.5px] text-[#26382D]/70">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-[#164B36] font-medium hover:underline underline-offset-4 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to home</span>
          </button>

          <div className="flex items-center gap-4">
            {isEditingExisting && (
              <span className="font-medium text-[#9B7440]">
                Editing saved {reflection.year} edition
              </span>
            )}
            {formattedSavedTime && (
              <span className="tabular-nums">Saved locally · {formattedSavedTime}</span>
            )}
            {(filledCount > 0 || reflection.displayName.trim().length > 0) && (
              <button
                type="button"
                onClick={onRequestClearDraft}
                className="inline-flex items-center gap-1.5 text-[#26382D]/70 hover:text-[#164B36] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Clear draft</span>
              </button>
            )}
          </div>
        </div>

        <div className="mt-6">
          <div className="flex items-center justify-between text-[13px] text-[#26382D]/75">
            <span className="font-medium text-[#164B36]">
              Step {currentStep + 1} of {STEPS.length} <span aria-hidden="true">·</span>{' '}
              {STEPS[currentStep].shortLabel}
            </span>
            <span className="tabular-nums">
              {filledCount} of 6 reflections added
            </span>
          </div>

          <div
            className="mt-2.5 h-1.5 w-full rounded-full bg-[#26382D]/10 overflow-hidden"
            role="progressbar"
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Reflection progress"
          >
            <div
              className="h-full bg-[#164B36] transition-all duration-200 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <nav
            aria-label="Reflection steps"
            className="mt-4 grid grid-cols-5 gap-1.5 sm:gap-2"
          >
            {STEPS.map((step) => {
              const isActive = step.id === currentStep;
              const isVisited = step.id < currentStep;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => {
                    onStepChange(step.id);
                    setValidationNotice(null);
                  }}
                  aria-current={isActive ? 'step' : undefined}
                  className={`py-2 px-2 rounded-lg text-[12px] sm:text-[13px] font-medium text-center transition-colors truncate cursor-pointer ${
                    isActive
                      ? 'bg-[#164B36] text-white'
                      : isVisited
                        ? 'bg-[#E4ECE0] text-[#164B36] hover:bg-[#A8C3A0]/45'
                        : 'bg-white/70 text-[#26382D]/70 hover:bg-white hover:text-[#164B36]'
                  }`}
                >
                  <span className="hidden sm:inline">{step.id + 1}. </span>
                  {step.shortLabel}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="mt-6 rounded-2xl bg-white border border-[#26382D]/10 shadow-[0_12px_36px_-24px_rgba(22,75,54,0.2)] p-6 sm:p-10 animate-fade-up">
          {currentStep === 0 && (
            <div>
              <p className="text-[12px] font-semibold tracking-[0.06em] text-[#9B7440]">
                STEP 01 · YOUR EDITION
              </p>
              <h1 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#164B36] tracking-tight">
                Let&apos;s set the cover of your Yearmark.
              </h1>
              <p className="mt-2.5 text-[15px] leading-relaxed text-[#26382D]/75">
                Choose the year you are reflecting on and add your name if you would like it printed
                on the cover. Every reflection question ahead is completely optional.
              </p>

              <div className="mt-8 space-y-6">
                <div>
                  <label
                    htmlFor="yearmark-year"
                    className="block text-[14px] font-semibold text-[#164B36]"
                  >
                    Year being reviewed
                  </label>
                  <p className="mt-1 text-[13.5px] text-[#26382D]/68">
                    Defaults to 2026, or select any earlier year you want to revisit.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {AVAILABLE_YEARS.map((yearOption) => {
                      const selected = reflection.year === yearOption;
                      return (
                        <button
                          key={yearOption}
                          type="button"
                          onClick={() => updateField('year', yearOption)}
                          aria-pressed={selected}
                          className={`min-w-[72px] py-2.5 px-4 rounded-lg text-[14px] font-medium tabular-nums transition-colors cursor-pointer ${
                            selected
                              ? 'bg-[#164B36] text-white'
                              : 'bg-[#F4F1E8] text-[#26382D] border border-[#26382D]/12 hover:border-[#164B36]/40'
                          }`}
                        >
                          {yearOption}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <label
                      htmlFor="yearmark-name"
                      className="block text-[14px] font-semibold text-[#164B36]"
                    >
                      Display name{' '}
                      <span className="font-normal text-[#26382D]/55">(optional)</span>
                    </label>
                    <span className="text-[12px] text-[#26382D]/50 tabular-nums">
                      {reflection.displayName.length}/{MAX_NAME_LENGTH}
                    </span>
                  </div>
                  <p className="mt-1 text-[13.5px] text-[#26382D]/68">
                    First name, full name, or leave blank for an unnamed Personal Edition.
                  </p>
                  <input
                    id="yearmark-name"
                    type="text"
                    maxLength={MAX_NAME_LENGTH}
                    value={reflection.displayName}
                    onChange={(e) => updateField('displayName', e.target.value)}
                    placeholder="e.g. Jordan Ellis"
                    className="mt-2.5 w-full rounded-xl border border-[#26382D]/18 bg-[#F4F1E8]/45 px-4 py-3 text-[15px] text-[#26382D] placeholder:text-[#26382D]/40 focus:border-[#164B36] focus:bg-white transition-colors"
                  />
                </div>
              </div>
            </div>
          )}

          {currentStep === 1 && (
            <div>
              <p className="text-[12px] font-semibold tracking-[0.06em] text-[#9B7440]">
                STEP 02 · HIGHLIGHTS
              </p>
              <h1 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#164B36] tracking-tight">
                What stood out in {reflection.year}?
              </h1>
              <p className="mt-2.5 text-[15px] leading-relaxed text-[#26382D]/75">
                Write a sentence or a few thoughts—whatever feels natural. You can skip any prompt
                and return to it anytime.
              </p>

              <div className="mt-8 space-y-7">
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <label
                      htmlFor="field-achievement"
                      className="block text-[15px] font-semibold text-[#164B36]"
                    >
                      Biggest achievement{' '}
                      <span className="font-normal text-[13px] text-[#26382D]/55">(optional)</span>
                    </label>
                    <span className="text-[12px] text-[#26382D]/50 tabular-nums">
                      {reflection.biggestAchievement.length}/{MAX_FIELD_LENGTH}
                    </span>
                  </div>
                  <p className="mt-1 text-[13.5px] text-[#26382D]/70">
                    What are you most proud of accomplishing this year?
                  </p>
                  <textarea
                    id="field-achievement"
                    rows={4}
                    maxLength={MAX_FIELD_LENGTH}
                    value={reflection.biggestAchievement}
                    onChange={(e) => updateField('biggestAchievement', e.target.value)}
                    placeholder="For example: finishing a long-term project, starting a healthier routine, changing careers, or keeping a promise to yourself..."
                    className="mt-2.5 w-full rounded-xl border border-[#26382D]/18 bg-[#F4F1E8]/45 px-4 py-3.5 text-[15px] leading-relaxed text-[#26382D] placeholder:text-[#26382D]/42 focus:border-[#164B36] focus:bg-white transition-colors resize-y"
                  />
                </div>

                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <label
                      htmlFor="field-moments"
                      className="block text-[15px] font-semibold text-[#164B36]"
                    >
                      Memorable moments{' '}
                      <span className="font-normal text-[13px] text-[#26382D]/55">(optional)</span>
                    </label>
                    <span className="text-[12px] text-[#26382D]/50 tabular-nums">
                      {reflection.memorableMoments.length}/{MAX_FIELD_LENGTH}
                    </span>
                  </div>
                  <p className="mt-1 text-[13.5px] text-[#26382D]/70">
                    What experiences or moments made this year special?
                  </p>
                  <textarea
                    id="field-moments"
                    rows={4}
                    maxLength={MAX_FIELD_LENGTH}
                    value={reflection.memorableMoments}
                    onChange={(e) => updateField('memorableMoments', e.target.value)}
                    placeholder="Think of a trip, a conversation that stayed with you, an ordinary afternoon that felt peaceful, or a celebration worth remembering..."
                    className="mt-2.5 w-full rounded-xl border border-[#26382D]/18 bg-[#F4F1E8]/45 px-4 py-3.5 text-[15px] leading-relaxed text-[#26382D] placeholder:text-[#26382D]/42 focus:border-[#164B36] focus:bg-white transition-colors resize-y"
                  />
                </div>
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div>
              <p className="text-[12px] font-semibold tracking-[0.06em] text-[#9B7440]">
                STEP 03 · GROWTH
              </p>
              <h1 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#164B36] tracking-tight">
                What stretched you and what did it teach you?
              </h1>
              <p className="mt-2.5 text-[15px] leading-relaxed text-[#26382D]/75">
                Honest reflection makes room for both difficulty and growth. Share only as much as
                feels comfortable.
              </p>

              <div className="mt-8 space-y-7">
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <label
                      htmlFor="field-challenge"
                      className="block text-[15px] font-semibold text-[#164B36]"
                    >
                      Biggest challenge{' '}
                      <span className="font-normal text-[13px] text-[#26382D]/55">(optional)</span>
                    </label>
                    <span className="text-[12px] text-[#26382D]/50 tabular-nums">
                      {reflection.biggestChallenge.length}/{MAX_FIELD_LENGTH}
                    </span>
                  </div>
                  <p className="mt-1 text-[13.5px] text-[#26382D]/70">
                    What was one of the most difficult things you faced this year?
                  </p>
                  <textarea
                    id="field-challenge"
                    rows={4}
                    maxLength={MAX_FIELD_LENGTH}
                    value={reflection.biggestChallenge}
                    onChange={(e) => updateField('biggestChallenge', e.target.value)}
                    placeholder="For example: navigating uncertainty, recovering from burnout, adapting to a big life change, or setting firmer boundaries..."
                    className="mt-2.5 w-full rounded-xl border border-[#26382D]/18 bg-[#F4F1E8]/45 px-4 py-3.5 text-[15px] leading-relaxed text-[#26382D] placeholder:text-[#26382D]/42 focus:border-[#164B36] focus:bg-white transition-colors resize-y"
                  />
                </div>

                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <label
                      htmlFor="field-lessons"
                      className="block text-[15px] font-semibold text-[#164B36]"
                    >
                      Lessons learned{' '}
                      <span className="font-normal text-[13px] text-[#26382D]/55">(optional)</span>
                    </label>
                    <span className="text-[12px] text-[#26382D]/50 tabular-nums">
                      {reflection.lessonsLearned.length}/{MAX_FIELD_LENGTH}
                    </span>
                  </div>
                  <p className="mt-1 text-[13.5px] text-[#26382D]/70">
                    What did this year teach you?
                  </p>
                  <textarea
                    id="field-lessons"
                    rows={4}
                    maxLength={MAX_FIELD_LENGTH}
                    value={reflection.lessonsLearned}
                    onChange={(e) => updateField('lessonsLearned', e.target.value)}
                    placeholder="What perspective feels clearer now than it did twelve months ago? What truth about yourself or your pace will you carry forward?"
                    className="mt-2.5 w-full rounded-xl border border-[#26382D]/18 bg-[#F4F1E8]/45 px-4 py-3.5 text-[15px] leading-relaxed text-[#26382D] placeholder:text-[#26382D]/42 focus:border-[#164B36] focus:bg-white transition-colors resize-y"
                  />
                </div>
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div>
              <p className="text-[12px] font-semibold tracking-[0.06em] text-[#9B7440]">
                STEP 04 · PERSPECTIVE
              </p>
              <h1 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#164B36] tracking-tight">
                Gratitude and what comes next.
              </h1>
              <p className="mt-2.5 text-[15px] leading-relaxed text-[#26382D]/75">
                Close your reflection by naming what sustained you this year and what you hope to
                invite into {reflection.year + 1}.
              </p>

              <div className="mt-8 space-y-7">
                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <label
                      htmlFor="field-gratitude"
                      className="block text-[15px] font-semibold text-[#164B36]"
                    >
                      Gratitude{' '}
                      <span className="font-normal text-[13px] text-[#26382D]/55">(optional)</span>
                    </label>
                    <span className="text-[12px] text-[#26382D]/50 tabular-nums">
                      {reflection.gratitude.length}/{MAX_FIELD_LENGTH}
                    </span>
                  </div>
                  <p className="mt-1 text-[13.5px] text-[#26382D]/70">
                    What people, experiences, or things are you most grateful for?
                  </p>
                  <textarea
                    id="field-gratitude"
                    rows={4}
                    maxLength={MAX_FIELD_LENGTH}
                    value={reflection.gratitude}
                    onChange={(e) => updateField('gratitude', e.target.value)}
                    placeholder="A friend who showed up, family support, your health, a quiet daily ritual, or a place that brought you comfort..."
                    className="mt-2.5 w-full rounded-xl border border-[#26382D]/18 bg-[#F4F1E8]/45 px-4 py-3.5 text-[15px] leading-relaxed text-[#26382D] placeholder:text-[#26382D]/42 focus:border-[#164B36] focus:bg-white transition-colors resize-y"
                  />
                </div>

                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <label
                      htmlFor="field-ahead"
                      className="block text-[15px] font-semibold text-[#164B36]"
                    >
                      Looking ahead{' '}
                      <span className="font-normal text-[13px] text-[#26382D]/55">(optional)</span>
                    </label>
                    <span className="text-[12px] text-[#26382D]/50 tabular-nums">
                      {reflection.lookingAhead.length}/{MAX_FIELD_LENGTH}
                    </span>
                  </div>
                  <p className="mt-1 text-[13.5px] text-[#26382D]/70">
                    What are your hopes, intentions, or goals for the coming year?
                  </p>
                  <textarea
                    id="field-ahead"
                    rows={4}
                    maxLength={MAX_FIELD_LENGTH}
                    value={reflection.lookingAhead}
                    onChange={(e) => updateField('lookingAhead', e.target.value)}
                    placeholder={`What would you love ${reflection.year + 1} to feel like? What habits, creative work, or relationships do you want to prioritize?`}
                    className="mt-2.5 w-full rounded-xl border border-[#26382D]/18 bg-[#F4F1E8]/45 px-4 py-3.5 text-[15px] leading-relaxed text-[#26382D] placeholder:text-[#26382D]/42 focus:border-[#164B36] focus:bg-white transition-colors resize-y"
                  />
                </div>
              </div>
            </div>
          )}

          {currentStep === 4 && (
            <div>
              <p className="text-[12px] font-semibold tracking-[0.06em] text-[#9B7440]">
                STEP 05 · FINAL REVIEW
              </p>
              <h1 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#164B36] tracking-tight">
                Review your {reflection.year} reflections.
              </h1>
              <p className="mt-2.5 text-[15px] leading-relaxed text-[#26382D]/75">
                Look over what you have written before creating your Yearmark. Any skipped prompt
                will be gracefully omitted—nothing will be invented.
              </p>

              <div className="mt-7 rounded-xl bg-[#F4F1E8]/80 border border-[#26382D]/10 px-5 py-4 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-[12px] font-medium text-[#26382D]/60">Edition cover</p>
                  <p className="mt-0.5 font-display text-[16px] font-semibold text-[#164B36] tabular-nums">
                    {reflection.year}{' '}
                    <span className="font-normal text-[#26382D]/50" aria-hidden="true">
                      ·
                    </span>{' '}
                    {reflection.displayName.trim() || 'Personal Edition'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onStepChange(0)}
                  className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#164B36] hover:underline underline-offset-4 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Edit details</span>
                </button>
              </div>

              <div className="mt-6 divide-y divide-[#26382D]/10 border-y border-[#26382D]/10">
                {reviewItems.map((item) => {
                  const hasContent = item.value.trim().length > 0;
                  return (
                    <div key={item.label} className="py-4 flex items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <p className="text-[13.5px] font-semibold text-[#164B36]">{item.label}</p>
                        {hasContent ? (
                          <p className="mt-1.5 text-[14.5px] leading-relaxed text-[#26382D]/85 whitespace-pre-line">
                            {item.value.trim()}
                          </p>
                        ) : (
                          <p className="mt-1 text-[13.5px] italic text-[#26382D]/50">
                            Skipped — this chapter will be omitted from your recap.
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onStepChange(item.stepIndex)}
                        className="shrink-0 text-[13px] font-medium text-[#164B36] hover:underline underline-offset-4 py-1 cursor-pointer"
                      >
                        {hasContent ? 'Edit' : 'Add'}
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 rounded-xl bg-[#F4F1E8]/85 border border-[#164B36]/14 px-5 py-4 text-[13.5px] leading-relaxed text-[#26382D]/82">
                <p className="font-display font-semibold text-[#164B36]">Your Privacy Matters</p>
                <p className="mt-1.5">
                  Your reflections are saved locally in your browser. When you generate your
                  Yearmark, your submitted responses are securely sent through Netlify AI Gateway to
                  an AI service for processing. No account is required, and you can delete your
                  saved Yearmarks at any time.
                </p>
                <p className="mt-2 text-[13px] font-medium text-[#164B36]/85">
                  Please avoid sharing sensitive personal information.
                </p>
              </div>

              {(validationNotice || generationError) && (
                <div
                  role="alert"
                  className="mt-5 rounded-xl bg-[#FDF2F2] border border-[#7A2E2E]/25 px-4 py-3.5 flex items-start gap-3 text-[14px] text-[#7A2E2E]"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="flex-1">
                    <p>{validationNotice || generationError}</p>
                    {filledCount === 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setValidationNotice(null);
                          onStepChange(1);
                        }}
                        className="mt-2 font-semibold underline underline-offset-4 cursor-pointer"
                      >
                        Go to Step 2 to share a reflection
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="mt-10 pt-6 border-t border-[#26382D]/10 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex items-center justify-center gap-2 whitespace-nowrap px-5 py-3 rounded-lg border border-[#26382D]/18 text-[14.5px] font-medium text-[#26382D] hover:bg-[#F4F1E8] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>{currentStep === 0 ? 'Cancel' : 'Back'}</span>
            </button>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              {currentStep > 0 && currentStep < STEPS.length - 1 && (
                <button
                  type="button"
                  onClick={handleNext}
                  className="whitespace-nowrap px-4 py-3 rounded-lg text-[14px] font-medium text-[#26382D]/70 hover:text-[#164B36] hover:bg-[#F4F1E8]/70 transition-colors cursor-pointer"
                >
                  Skip step
                </button>
              )}

              {currentStep < STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center justify-center gap-2 whitespace-nowrap px-6 py-3 rounded-lg bg-[#164B36] text-white text-[14.5px] font-medium hover:bg-[#113C2B] transition-colors cursor-pointer"
                >
                  <span>{currentStep === 3 ? 'Review My Reflections' : 'Continue'}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleTriggerGenerate}
                  className="inline-flex items-center justify-center gap-2 whitespace-nowrap px-7 py-3.5 rounded-lg bg-[#164B36] text-white text-[15px] font-semibold hover:bg-[#113C2B] transition-colors cursor-pointer"
                >
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>Generate My Yearmark</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
