import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  Pencil,
  Plus,
} from 'lucide-react';
import { downloadYearmarkPdf } from '../services/pdfExport';
import { formatRecapAsPlainText } from '../services/yearmarkService';
import { RecapSectionContent, YearmarkRecap } from '../types/yearmark';
import { BrandLogo } from './BrandLogo';

interface ResultsPageProps {
  recap: YearmarkRecap | null;
  savedEditionsCount: number;
  onEditReflections: () => void;
  onCreateAnother: () => void;
  onStartFromSample: () => void;
  onViewEditions: () => void;
  onBackHome: () => void;
}

export const ResultsPage: React.FC<ResultsPageProps> = ({
  recap,
  savedEditionsCount,
  onEditReflections,
  onCreateAnother,
  onStartFromSample,
  onViewEditions,
  onBackHome,
}) => {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  const [pdfStatus, setPdfStatus] = useState<'idle' | 'saved' | 'error'>('idle');

  if (!recap) {
    return (
      <section className="min-h-[calc(100vh-4rem)] bg-[#F4F1E8] flex items-center justify-center px-5 py-16">
        <div className="max-w-md w-full rounded-2xl bg-white border border-[#26382D]/10 p-9 text-center">
          <h1 className="font-display text-2xl font-semibold text-[#164B36]">
            No Yearmark created yet
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-[#26382D]/75">
            Share a few reflections about your year to create a keepsake story you can save and
            download.
          </p>
          <button
            type="button"
            onClick={onStartFromSample}
            className="mt-6 px-6 py-3 rounded-lg bg-[#164B36] text-white text-[14.5px] font-medium hover:bg-[#113C2B] transition-colors cursor-pointer"
          >
            Create My Yearmark
          </button>
        </div>
      </section>
    );
  }

  const optionalChapters: {
    key: string;
    section: RecapSectionContent;
    surface: 'white' | 'sage';
  }[] = [];

  if (recap.proudestMoments) {
    optionalChapters.push({
      key: 'proudest',
      section: recap.proudestMoments,
      surface: 'white',
    });
  }
  if (recap.momentsWorthRemembering) {
    optionalChapters.push({
      key: 'moments',
      section: recap.momentsWorthRemembering,
      surface: 'sage',
    });
  }
  if (recap.challengesOvercame) {
    optionalChapters.push({
      key: 'challenges',
      section: recap.challengesOvercame,
      surface: 'white',
    });
  }
  if (recap.lessonsLearned) {
    optionalChapters.push({
      key: 'lessons',
      section: recap.lessonsLearned,
      surface: 'sage',
    });
  }
  if (recap.gratitude) {
    optionalChapters.push({
      key: 'gratitude',
      section: recap.gratitude,
      surface: 'white',
    });
  }

  const totalChapters = optionalChapters.length + 2;

  const formattedDate = new Date(recap.generatedAt).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const handleCopy = async () => {
    const plainText = formatRecapAsPlainText(recap);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(plainText);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = plainText;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopyStatus('copied');
      window.setTimeout(() => setCopyStatus('idle'), 2600);
    } catch {
      setCopyStatus('error');
      window.setTimeout(() => setCopyStatus('idle'), 3000);
    }
  };

  const handleDownloadPdf = () => {
    try {
      downloadYearmarkPdf(recap);
      setPdfStatus('saved');
      window.setTimeout(() => setPdfStatus('idle'), 2600);
    } catch {
      setPdfStatus('error');
      window.setTimeout(() => setPdfStatus('idle'), 3000);
    }
  };

  return (
    <div className="bg-[#F4F1E8] text-[#26382D] pb-20">
      {recap.isSample && (
        <div className="no-print bg-[#E4ECE0] border-b border-[#164B36]/12">
          <div className="max-w-4xl mx-auto px-5 sm:px-8 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-[14px] text-[#164B36]">
              <span className="font-semibold">Sample Edition</span>{' '}
              <span aria-hidden="true">·</span> You are previewing a completed 2026 Yearmark.
            </p>
            <button
              type="button"
              onClick={onStartFromSample}
              className="self-start sm:self-auto whitespace-nowrap px-4 py-2 rounded-lg bg-[#164B36] text-white text-[13.5px] font-medium hover:bg-[#113C2B] transition-colors cursor-pointer"
            >
              Create My Own Yearmark
            </button>
          </div>
        </div>
      )}

      <div className="no-print border-b border-[#26382D]/10 bg-[#F4F1E8]">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#164B36] hover:underline underline-offset-4 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Home</span>
            </button>
            {savedEditionsCount > 0 && (
              <button
                type="button"
                onClick={onViewEditions}
                className="text-[14px] font-medium text-[#26382D]/78 hover:text-[#164B36] hover:underline underline-offset-4 tabular-nums cursor-pointer"
              >
                My Yearmarks ({savedEditionsCount})
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {!recap.isSample && (
              <button
                type="button"
                onClick={onEditReflections}
                className="inline-flex items-center gap-2 whitespace-nowrap px-4 py-2.5 rounded-lg border border-[#26382D]/18 bg-white text-[13.5px] font-medium text-[#26382D] hover:bg-[#F4F1E8] transition-colors cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Edit My Reflections</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 whitespace-nowrap px-4 py-2.5 rounded-lg border border-[#26382D]/18 bg-white text-[13.5px] font-medium text-[#26382D] hover:bg-[#F4F1E8] transition-colors cursor-pointer"
            >
              {copyStatus === 'copied' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#164B36]" aria-hidden="true" />
                  <span className="text-[#164B36]">Copied Yearmark</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{copyStatus === 'error' ? 'Copy failed' : 'Copy Yearmark'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-2 whitespace-nowrap px-4 py-2.5 rounded-lg bg-[#164B36] text-white text-[13.5px] font-medium hover:bg-[#113C2B] transition-colors cursor-pointer"
            >
              {pdfStatus === 'saved' ? (
                <>
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>PDF Downloaded</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{pdfStatus === 'error' ? 'Retry PDF' : 'Download as PDF'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      <article className="max-w-4xl mx-auto px-5 sm:px-8 pt-10 sm:pt-14 animate-fade-up">
        <header className="print-break-avoid rounded-2xl overflow-hidden bg-[#164B36] text-[#F4F1E8] shadow-[0_20px_50px_-30px_rgba(22,75,54,0.45)]">
          <div className="px-7 py-10 sm:px-12 sm:py-14 lg:px-14 lg:py-16">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-[#F4F1E8]/15">
              <BrandLogo variant="ivory" />
              <span className="text-[12.5px] tracking-[0.06em] text-[#A8C3A0]">
                Every year leaves a mark.
              </span>
            </div>

            <div className="mt-10 sm:mt-12 grid grid-cols-1 md:grid-cols-12 gap-8 items-end">
              <div className="md:col-span-7">
                <p className="text-[13px] font-medium tracking-[0.06em] text-[#A8C3A0]">
                  PERSONAL YEAR-IN-REVIEW
                </p>
                <h1
                  className="mt-2 font-display font-semibold tracking-[-0.04em] leading-none text-[#F4F1E8] tabular-nums"
                  style={{ fontSize: 'clamp(3.25rem, 8vw, 5.25rem)' }}
                >
                  {recap.year}
                </h1>
              </div>

              <div className="md:col-span-5 md:text-right">
                <p className="text-[12.5px] text-[#A8C3A0]">
                  {recap.displayName ? 'Prepared for' : 'Edition'}
                </p>
                <p className="mt-1 font-display text-xl sm:text-2xl font-medium text-[#F4F1E8]">
                  {recap.displayName || 'Personal Edition'}
                </p>
                <p className="mt-3 text-[13px] text-[#F4F1E8]/68 tabular-nums">
                  {formattedDate} <span aria-hidden="true">·</span> {totalChapters} sections
                </p>
              </div>
            </div>
          </div>
          <div className="h-[3px] w-full bg-[#C69B62]" aria-hidden="true" />
        </header>

        <section className="print-break-avoid mt-12 sm:mt-16 py-10 sm:py-12 border-y border-[#C69B62]/45 text-center px-4 sm:px-10">
          <p className="text-[12px] font-semibold tracking-[0.1em] text-[#9B7440]">
            YOUR YEAR IN ONE SENTENCE
          </p>
          <blockquote className="mt-5 font-display text-2xl sm:text-[30px] font-medium leading-[1.42] tracking-[-0.015em] text-[#164B36] max-w-3xl mx-auto text-balance">
            &ldquo;{recap.oneSentenceSummary}&rdquo;
          </blockquote>
        </section>

        {optionalChapters.length > 0 && (
          <div className="mt-12 sm:mt-16 space-y-8 sm:space-y-10">
            {optionalChapters.map((item, idx) => {
              const chapterNumber = String(idx + 1).padStart(2, '0');
              const isSage = item.surface === 'sage';

              return (
                <section
                  key={item.key}
                  className={`print-break-avoid rounded-2xl border p-7 sm:p-11 lg:p-12 ${
                    isSage
                      ? 'bg-[#E4ECE0]/70 border-[#164B36]/12'
                      : 'bg-white border-[#26382D]/10'
                  }`}
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-start">
                    <div className="lg:col-span-4">
                      <p className="font-display text-[12px] font-semibold tracking-[0.08em] text-[#9B7440] tabular-nums">
                        CHAPTER {chapterNumber}
                      </p>
                      <h2 className="mt-2.5 font-display text-2xl sm:text-[26px] font-semibold tracking-[-0.02em] text-[#164B36] leading-snug text-balance">
                        {item.section.title}
                      </h2>
                      <p className="mt-2.5 text-[14px] leading-relaxed text-[#26382D]/70">
                        {item.section.lead}
                      </p>

                      {item.section.highlight && (
                        <div className="mt-6 pt-5 border-t border-[#26382D]/12">
                          <p className="text-[11.5px] font-semibold tracking-[0.06em] text-[#164B36]/70">
                            IN YOUR WORDS
                          </p>
                          <p className="mt-1.5 text-[14px] leading-relaxed text-[#26382D]/85 italic">
                            &ldquo;{item.section.highlight}&rdquo;
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="lg:col-span-8 space-y-5 text-[16px] sm:text-[16.5px] leading-[1.82] text-[#26382D]/90 max-w-2xl">
                      {item.section.paragraphs.map((paragraph, pIndex) => (
                        <p key={pIndex}>{paragraph}</p>
                      ))}
                    </div>
                  </div>
                </section>
              );
            })}
          </div>
        )}

        <section className="print-break-avoid mt-12 sm:mt-16 rounded-2xl bg-[#26382D] text-[#F4F1E8] p-8 sm:p-12 lg:p-14">
          <div className="max-w-2xl">
            <div className="w-10 h-[2px] bg-[#C69B62]" aria-hidden="true" />
            <p className="mt-5 text-[12px] font-semibold tracking-[0.09em] text-[#C69B62]">
              A NOTE TO YOUR FUTURE SELF
            </p>
            <h2 className="mt-4 font-display text-2xl sm:text-[28px] font-medium text-[#F4F1E8] tracking-tight">
              {recap.noteToFutureSelf.salutation}
            </h2>

            <div className="mt-6 space-y-5 text-[16px] sm:text-[16.5px] leading-[1.82] text-[#F4F1E8]/88 tracking-[0.005em]">
              {recap.noteToFutureSelf.paragraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            <p className="mt-8 pt-6 border-t border-[#F4F1E8]/15 font-display text-[15px] font-medium text-[#A8C3A0]">
              — {recap.noteToFutureSelf.closing}
            </p>
          </div>
        </section>

        <footer className="mt-12 sm:mt-14 pt-10 border-t border-[#26382D]/12 text-center">
          <div className="flex justify-center">
            <BrandLogo variant="forest" />
          </div>
          <p className="mt-3 text-[14.5px] text-[#26382D]/72">
            Every year leaves a mark. Keep this edition for when you want to remember who you were
            in {recap.year}.
          </p>

          <div className="no-print mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-2 whitespace-nowrap px-5 py-3 rounded-lg bg-[#164B36] text-white text-[14.5px] font-medium hover:bg-[#113C2B] transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>{pdfStatus === 'saved' ? 'PDF Downloaded' : 'Download as PDF'}</span>
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 whitespace-nowrap px-5 py-3 rounded-lg border border-[#164B36]/25 bg-white text-[#164B36] text-[14.5px] font-medium hover:bg-[#164B36]/6 transition-colors cursor-pointer"
            >
              {copyStatus === 'copied' ? (
                <>
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>Copied to Clipboard</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  <span>Copy Yearmark</span>
                </>
              )}
            </button>

            {!recap.isSample && (
              <button
                type="button"
                onClick={onEditReflections}
                className="inline-flex items-center gap-2 whitespace-nowrap px-5 py-3 rounded-lg border border-[#26382D]/18 bg-white text-[#26382D] text-[14.5px] font-medium hover:bg-[#F4F1E8] transition-colors cursor-pointer"
              >
                <Pencil className="w-4 h-4" aria-hidden="true" />
                <span>Edit My Reflections</span>
              </button>
            )}

            <button
              type="button"
              onClick={recap.isSample ? onStartFromSample : onCreateAnother}
              className="inline-flex items-center gap-2 whitespace-nowrap px-5 py-3 rounded-lg text-[14.5px] font-medium text-[#164B36] hover:bg-[#164B36]/8 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>{recap.isSample ? 'Create My Yearmark' : 'Create Another Yearmark'}</span>
            </button>
          </div>
        </footer>
      </article>
    </div>
  );
};
