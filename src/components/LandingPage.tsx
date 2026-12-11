import React, { useState } from 'react';
import { ArrowRight, BookOpen } from 'lucide-react';
import { SAMPLE_RECAP } from '../services/yearmarkService';
import { YearmarkRecap } from '../types/yearmark';
import { BrandLogo } from './BrandLogo';
import { SavedEditionsList } from './SavedEditionsList';

const JOURNAL_IMAGE_PATH = '/src/assets/images/yearmark_journal_light_1796997219610.jpg';
const CANOPY_IMAGE_PATH = '/src/assets/images/yearmark_evergreen_canopy_1796997220565.jpg';

type PreviewTabKey = 'summary' | 'proudest' | 'lessons' | 'future';

interface LandingPageProps {
  hasSavedDraft: boolean;
  savedDraftYear: number | null;
  isEditingDraft: boolean;
  savedEditions: YearmarkRecap[];
  onStartNewYearmark: () => void;
  onResumeDraft: () => void;
  onOpenEdition: (edition: YearmarkRecap) => void;
  onEditEdition: (edition: YearmarkRecap) => void;
  onDeleteEdition: (edition: YearmarkRecap) => void;
  onViewEditions: () => void;
  onViewSampleRecap: () => void;
  onRequestClearData: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  hasSavedDraft,
  savedDraftYear,
  isEditingDraft,
  savedEditions,
  onStartNewYearmark,
  onResumeDraft,
  onOpenEdition,
  onEditEdition,
  onDeleteEdition,
  onViewEditions,
  onViewSampleRecap,
  onRequestClearData,
}) => {
  const [activeTab, setActiveTab] = useState<PreviewTabKey>('summary');
  const [journalImgFailed, setJournalImgFailed] = useState(false);
  const [canopyImgFailed, setCanopyImgFailed] = useState(false);

  const scrollToHowItWorks = () => {
    const el = document.getElementById('how-it-works');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const previewTabs: { key: PreviewTabKey; label: string }[] = [
    { key: 'summary', label: 'Year in One Sentence' },
    { key: 'proudest', label: 'Proudest Moments' },
    { key: 'lessons', label: 'Lessons Learned' },
    { key: 'future', label: 'Note to Future Self' },
  ];

  const hasSavedEditions = savedEditions.length > 0;
  const hasAnyLocalData = hasSavedDraft || hasSavedEditions;

  return (
    <div className="bg-[#F4F1E8] text-[#26382D]">
      <section className="relative pt-14 pb-20 sm:pt-20 sm:pb-28 lg:pt-24 lg:pb-32">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-[13px] font-medium tracking-[0.04em] text-[#164B36]/75">
                Personal Year-in-Review <span aria-hidden="true">·</span> Free &amp; private on your device
              </p>

              <h1
                className="mt-5 font-display font-semibold text-[#164B36] tracking-[-0.03em] leading-[1.08] text-balance"
                style={{ fontSize: 'clamp(2.45rem, 4.3vw, 3.8rem)' }}
              >
                Every year leaves a mark.
              </h1>

              <p className="mt-6 text-[19px] sm:text-[21px] font-medium text-[#26382D] leading-[1.45] max-w-xl">
                Your experiences. Your milestones. Your story — beautifully remembered.
              </p>

              <p className="mt-4 text-[16px] text-[#26382D]/78 leading-[1.7] max-w-lg">
                Reflect on the moments that shaped your year, celebrate how far you&apos;ve come,
                and create a personal story worth keeping.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={onStartNewYearmark}
                  className="inline-flex items-center justify-center gap-2.5 whitespace-nowrap px-6 py-3.5 rounded-lg bg-[#164B36] text-white text-[15px] font-medium hover:bg-[#113C2B] transition-colors cursor-pointer"
                >
                  <span>Create My Yearmark</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={scrollToHowItWorks}
                  className="inline-flex items-center justify-center whitespace-nowrap px-6 py-3.5 rounded-lg border border-[#164B36]/25 text-[#164B36] text-[15px] font-medium hover:bg-[#164B36]/6 transition-colors cursor-pointer"
                >
                  See How It Works
                </button>
              </div>

              {hasAnyLocalData && (
                <div className="mt-6 pt-5 border-t border-[#26382D]/10 flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px]">
                  {hasSavedDraft && (
                    <button
                      type="button"
                      onClick={onResumeDraft}
                      className="text-[#164B36] font-medium underline underline-offset-4 decoration-[#C69B62] hover:text-[#113C2B] transition-colors cursor-pointer"
                    >
                      {isEditingDraft
                        ? `Resume editing your ${savedDraftYear ?? 2026} Yearmark`
                        : `Resume unfinished ${savedDraftYear ?? 2026} draft`}
                    </button>
                  )}
                  {hasSavedEditions && (
                    <button
                      type="button"
                      onClick={onViewEditions}
                      className="text-[#26382D]/80 font-medium underline underline-offset-4 decoration-[#26382D]/30 hover:text-[#164B36] transition-colors tabular-nums cursor-pointer"
                    >
                      View your saved Yearmarks ({savedEditions.length})
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="lg:col-span-6 flex">
              <div className="w-full rounded-2xl bg-white border border-[#26382D]/10 shadow-[0_18px_45px_-28px_rgba(22,75,54,0.28)] overflow-hidden flex flex-col justify-between">
                <div className="bg-[#164B36] px-7 sm:px-9 pt-8 pb-7 text-[#F4F1E8] relative">
                  <div className="flex items-center justify-between gap-4">
                    <BrandLogo variant="ivory" size="sm" />
                    <span className="text-[12px] tracking-[0.06em] text-[#A8C3A0] tabular-nums">
                      EDITION 2026
                    </span>
                  </div>

                  <div className="mt-7 pt-6 border-t border-[#F4F1E8]/15 flex items-end justify-between gap-4">
                    <div>
                      <p className="text-[12px] tracking-[0.05em] text-[#A8C3A0]">
                        Personal Year-in-Review
                      </p>
                      <p className="mt-1 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#F4F1E8] tabular-nums">
                        2026
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[12px] text-[#A8C3A0]/90">Prepared for</p>
                      <p className="text-[15px] font-medium text-[#F4F1E8]">
                        {SAMPLE_RECAP.displayName}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="h-[2px] w-full bg-[#C69B62]" aria-hidden="true" />

                <div className="p-7 sm:p-9 bg-white flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-[12px] font-semibold tracking-[0.06em] text-[#9B7440]">
                      Your Year in One Sentence
                    </p>
                    <blockquote className="mt-3 font-display text-[17px] sm:text-[18px] font-medium leading-[1.55] text-[#164B36]">
                      &ldquo;{SAMPLE_RECAP.oneSentenceSummary}&rdquo;
                    </blockquote>

                    <div className="mt-7 pt-6 border-t border-[#26382D]/10 grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div>
                        <p className="text-[12px] font-semibold text-[#164B36]/70">
                          01. Your Proudest Moments
                        </p>
                        <p className="mt-2 text-[14px] leading-[1.6] text-[#26382D]/78">
                          Completing an independent lighting monograph after eighteen months of
                          quiet morning work, and crossing a first half-marathon finish line.
                        </p>
                      </div>
                      <div>
                        <p className="text-[12px] font-semibold text-[#164B36]/70">
                          04. Lessons You Learned
                        </p>
                        <p className="mt-2 text-[14px] leading-[1.6] text-[#26382D]/78">
                          Pace is not a measure of progress. Unhurried attention compounds into the
                          work and friendships that last.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-7 pt-5 border-t border-[#26382D]/10 flex items-center justify-between gap-4">
                    <span className="text-[13px] text-[#26382D]/60">
                      6 chapters <span aria-hidden="true">·</span> Ready for PDF &amp; copy
                    </span>
                    <button
                      type="button"
                      onClick={onViewSampleRecap}
                      className="inline-flex items-center gap-1.5 whitespace-nowrap text-[14px] font-medium text-[#164B36] hover:text-[#113C2B] underline underline-offset-4 decoration-[#C69B62] transition-colors cursor-pointer"
                    >
                      <BookOpen className="w-4 h-4" aria-hidden="true" />
                      <span>Read sample edition</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SAVED EDITIONS SECTION (shown automatically when user has created 1+ Yearmarks) */}
      {hasSavedEditions && (
        <SavedEditionsList
          editions={savedEditions}
          onOpenEdition={onOpenEdition}
          onEditEdition={onEditEdition}
          onDeleteEdition={onDeleteEdition}
          onCreateNew={onStartNewYearmark}
        />
      )}

      <section
        id="how-it-works"
        className="scroll-mt-20 py-20 sm:py-24 bg-[#E4ECE0]/65 border-y border-[#26382D]/8"
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-8 lg:px-12">
          <div className="max-w-2xl">
            <p className="text-[13px] font-medium tracking-[0.04em] text-[#164B36]/80">
              How It Works
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-[#164B36] text-balance">
              Three quiet steps from scattered memories to a keepsake story.
            </h2>
            <p className="mt-4 text-[16px] leading-[1.7] text-[#26382D]/78">
              Set aside three to five unhurried minutes. No account, no blank-page pressure, and
              every question is optional.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
            {[
              {
                number: '01',
                title: 'Reflect',
                description:
                  'Share your achievements, memorable moments, challenges, and lessons at your own pace. Skip any question that does not fit your year.',
              },
              {
                number: '02',
                title: 'Create',
                description:
                  'Turn your reflections into a meaningful personal year-in-review structured like a calm digital keepsake—faithful only to what you shared.',
              },
              {
                number: '03',
                title: 'Remember',
                description:
                  'View, copy, and download your finished Yearmark as a clean editorial PDF you can archive or revisit years from now.',
              },
            ].map((step) => (
              <div
                key={step.number}
                className="pt-6 border-t border-[#164B36]/20 flex flex-col justify-between"
              >
                <div>
                  <span className="font-display text-[13px] font-semibold tracking-[0.08em] text-[#9B7440] tabular-nums">
                    {step.number}
                  </span>
                  <h3 className="mt-3 font-display text-2xl font-semibold text-[#164B36] tracking-tight">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-[15px] leading-[1.7] text-[#26382D]/82">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="preview" className="scroll-mt-20 py-20 sm:py-28">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-[13px] font-medium tracking-[0.04em] text-[#9B7440]">
                Inside a Completed Yearmark
              </p>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-[#164B36] text-balance">
                Designed to read like a personal publication, not a log file.
              </h2>
            </div>

            <button
              type="button"
              onClick={onViewSampleRecap}
              className="self-start lg:self-auto inline-flex items-center gap-2 whitespace-nowrap px-5 py-2.5 rounded-lg border border-[#164B36]/25 text-[14px] font-medium text-[#164B36] hover:bg-[#164B36]/6 transition-colors cursor-pointer"
            >
              <span>Inspect Full Sample Edition</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-10">
            <div
              role="tablist"
              aria-label="Sample Yearmark chapters"
              className="inline-flex flex-wrap gap-1.5 p-1.5 rounded-xl bg-[#EAE5D8] border border-[#26382D]/8"
            >
              {previewTabs.map((tab) => {
                const active = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.key)}
                    className={`whitespace-nowrap px-4 py-2 rounded-lg text-[13.5px] font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#164B36] text-white'
                        : 'text-[#26382D]/80 hover:text-[#164B36] hover:bg-white/60'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-6 rounded-2xl bg-white border border-[#26382D]/10 p-7 sm:p-10 lg:p-12">
              {activeTab === 'summary' && (
                <div className="max-w-3xl">
                  <p className="text-[12px] font-semibold tracking-[0.06em] text-[#9B7440]">
                    SECTION A · YOUR YEAR IN ONE SENTENCE
                  </p>
                  <p className="mt-5 font-display text-2xl sm:text-[28px] font-medium leading-[1.45] text-[#164B36]">
                    &ldquo;{SAMPLE_RECAP.oneSentenceSummary}&rdquo;
                  </p>
                  <p className="mt-6 text-[15px] leading-[1.7] text-[#26382D]/75">
                    Every Yearmark opens with a distilled thread drawn from your reflections—giving
                    you a single clear sentence to remember what this chapter of your life stood
                    for.
                  </p>
                </div>
              )}

              {activeTab === 'proudest' && SAMPLE_RECAP.proudestMoments && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  <div className="lg:col-span-4">
                    <p className="text-[12px] font-semibold tracking-[0.06em] text-[#9B7440]">
                      SECTION B · CHAPTER 01
                    </p>
                    <h3 className="mt-2 font-display text-2xl font-semibold text-[#164B36]">
                      {SAMPLE_RECAP.proudestMoments.title}
                    </h3>
                    <p className="mt-2 text-[14px] text-[#26382D]/70 leading-relaxed">
                      {SAMPLE_RECAP.proudestMoments.lead}
                    </p>
                  </div>
                  <div className="lg:col-span-8 space-y-4 text-[16px] leading-[1.78] text-[#26382D]/88">
                    {SAMPLE_RECAP.proudestMoments.paragraphs.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'lessons' && SAMPLE_RECAP.lessonsLearned && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  <div className="lg:col-span-4">
                    <p className="text-[12px] font-semibold tracking-[0.06em] text-[#9B7440]">
                      SECTION E · CHAPTER 04
                    </p>
                    <h3 className="mt-2 font-display text-2xl font-semibold text-[#164B36]">
                      {SAMPLE_RECAP.lessonsLearned.title}
                    </h3>
                    <p className="mt-2 text-[14px] text-[#26382D]/70 leading-relaxed">
                      {SAMPLE_RECAP.lessonsLearned.lead}
                    </p>
                  </div>
                  <div className="lg:col-span-8 space-y-4 text-[16px] leading-[1.78] text-[#26382D]/88">
                    {SAMPLE_RECAP.lessonsLearned.paragraphs.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'future' && (
                <div className="rounded-xl bg-[#164B36] text-[#F4F1E8] p-7 sm:p-9">
                  <p className="text-[12px] font-semibold tracking-[0.06em] text-[#C69B62]">
                    SECTION G · CLOSING LETTER
                  </p>
                  <p className="mt-4 font-display text-xl font-medium text-[#F4F1E8]">
                    {SAMPLE_RECAP.noteToFutureSelf.salutation}
                  </p>
                  <div className="mt-4 space-y-4 text-[15.5px] leading-[1.78] text-[#F4F1E8]/88 max-w-2xl">
                    {SAMPLE_RECAP.noteToFutureSelf.paragraphs.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </div>
                  <p className="mt-6 text-[14px] font-medium text-[#A8C3A0]">
                    — {SAMPLE_RECAP.noteToFutureSelf.closing}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section
        id="why-reflect"
        className="scroll-mt-20 py-20 sm:py-24 border-t border-[#26382D]/10"
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-stretch">
            <div className="lg:col-span-6">
              <div className="h-full min-h-[300px] sm:min-h-[380px] rounded-2xl overflow-hidden border border-[#26382D]/10 bg-[#E4ECE0] relative">
                {!journalImgFailed ? (
                  <img
                    src={JOURNAL_IMAGE_PATH}
                    alt="Forest green linen hardcover journal and warm brass fountain pen resting in morning sunlight"
                    referrerPolicy="no-referrer"
                    onError={() => setJournalImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full p-10 flex flex-col justify-end bg-[#164B36] text-[#F4F1E8]">
                    <BrandLogo variant="ivory" />
                    <p className="mt-4 text-sm text-[#A8C3A0]">
                      A quiet place to gather what this year meant.
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-[13px] font-medium tracking-[0.04em] text-[#9B7440]">
                Why Reflection Matters
              </p>
              <h2 className="mt-3 font-display text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-[#164B36] text-balance">
                Most years slip by faster than we notice what they taught us.
              </h2>

              <div className="mt-6 space-y-4 text-[16px] leading-[1.78] text-[#26382D]/82">
                <p>
                  Between deadlines, changing seasons, and the rush toward whatever comes next, it
                  is easy to forget the quiet milestones you worked months to reach—or the
                  difficult stretches you navigated with steadiness.
                </p>
                <p>
                  Taking even five minutes to put your year into words turns a blur of calendar
                  pages into lasting clarity. You leave with an honest record of who you were, what
                  you valued, and what you want to carry forward.
                </p>
              </div>

              <div className="mt-8 pt-6 border-t border-[#26382D]/10 grid grid-cols-2 gap-6">
                <div>
                  <p className="font-display text-xl font-semibold text-[#164B36] tabular-nums">
                    3–5 min
                  </p>
                  <p className="mt-1 text-[13.5px] text-[#26382D]/70">
                    Unhurried guided reflection
                  </p>
                </div>
                <div>
                  <p className="font-display text-xl font-semibold text-[#164B36]">
                    Local &amp; private
                  </p>
                  <p className="mt-1 text-[13.5px] text-[#26382D]/70">
                    Saved in your browser, no login
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 lg:px-12">
          <div className="relative rounded-2xl overflow-hidden bg-[#164B36] border border-[#26382D]/15">
            {!canopyImgFailed && (
              <img
                src={CANOPY_IMAGE_PATH}
                alt="Morning sunlight filtering through quiet evergreen trees"
                referrerPolicy="no-referrer"
                onError={() => setCanopyImgFailed(true)}
                className="absolute inset-0 w-full h-full object-cover opacity-40"
              />
            )}
            <div
              className="absolute inset-0 bg-gradient-to-r from-[#164B36]/95 via-[#164B36]/88 to-[#26382D]/80"
              aria-hidden="true"
            />

            <div className="relative z-10 px-7 py-14 sm:px-12 sm:py-16 lg:px-16 lg:py-20 max-w-2xl">
              <div className="w-10 h-[2px] bg-[#C69B62]" aria-hidden="true" />
              <h2 className="mt-6 font-display text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-[#F4F1E8] text-balance">
                Give your year a story worth returning to.
              </h2>
              <p className="mt-4 text-[16px] leading-[1.7] text-[#F4F1E8]/85">
                Start writing now—your progress saves automatically on this device, and you can
                export your finished Yearmark as a PDF in seconds.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onStartNewYearmark}
                  className="inline-flex items-center gap-2.5 whitespace-nowrap px-6 py-3.5 rounded-lg bg-[#F4F1E8] text-[#164B36] text-[15px] font-semibold hover:bg-white transition-colors cursor-pointer"
                >
                  <span>Create My Yearmark</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onViewSampleRecap}
                  className="inline-flex items-center whitespace-nowrap px-5 py-3.5 rounded-lg border border-[#F4F1E8]/30 text-[#F4F1E8] text-[15px] font-medium hover:bg-[#F4F1E8]/10 transition-colors cursor-pointer"
                >
                  View Sample Edition
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-[#26382D] text-[#F4F1E8]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 lg:px-12 py-12 sm:py-14">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 pb-8 border-b border-[#F4F1E8]/12">
            <div>
              <BrandLogo variant="ivory" />
              <p className="mt-2.5 text-[14px] text-[#A8C3A0]">Every year leaves a mark.</p>
            </div>

            <div className="flex flex-wrap items-center gap-x-7 gap-y-3 text-[14px] text-[#F4F1E8]/80">
              <button
                type="button"
                onClick={scrollToHowItWorks}
                className="hover:text-white transition-colors cursor-pointer"
              >
                How It Works
              </button>
              <button
                type="button"
                onClick={onViewSampleRecap}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Sample Recap
              </button>
              {hasSavedEditions && (
                <button
                  type="button"
                  onClick={onViewEditions}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  My Yearmarks
                </button>
              )}
              <button
                type="button"
                onClick={onStartNewYearmark}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Create My Yearmark
              </button>
              {hasAnyLocalData && (
                <button
                  type="button"
                  onClick={onRequestClearData}
                  className="text-[#A8C3A0] hover:text-white underline underline-offset-4 transition-colors cursor-pointer"
                >
                  Clear saved data
                </button>
              )}
            </div>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[13px] text-[#F4F1E8]/60">
            <p>
              Reflections stay privately in your browser&apos;s local storage during this preview
              edition. No account or login required.
            </p>
            <p className="whitespace-nowrap">© {new Date().getFullYear()} Yearmark</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
