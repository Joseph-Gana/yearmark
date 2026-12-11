import React from 'react';
import { ArrowRight, BookOpen, Pencil, Plus, Trash2 } from 'lucide-react';
import { YearmarkRecap } from '../types/yearmark';

interface SavedEditionsListProps {
  editions: YearmarkRecap[];
  onOpenEdition: (edition: YearmarkRecap) => void;
  onEditEdition: (edition: YearmarkRecap) => void;
  onDeleteEdition: (edition: YearmarkRecap) => void;
  onCreateNew: () => void;
  isStandaloneView?: boolean;
}

export const SavedEditionsList: React.FC<SavedEditionsListProps> = ({
  editions,
  onOpenEdition,
  onEditEdition,
  onDeleteEdition,
  onCreateNew,
  isStandaloneView = false,
}) => {
  if (editions.length === 0 && !isStandaloneView) {
    return null;
  }

  return (
    <section
      id="my-yearmarks"
      className={
        isStandaloneView
          ? 'min-h-[calc(100vh-4rem)] bg-[#F4F1E8] py-12 sm:py-16'
          : 'scroll-mt-20 py-14 sm:py-20 border-t border-[#26382D]/10 bg-[#F4F1E8]'
      }
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-[13px] font-medium tracking-[0.04em] text-[#9B7440]">
              Saved in This Browser
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-[#164B36]">
              My Yearmarks
            </h1>
            <p className="mt-2.5 text-[15.5px] leading-relaxed text-[#26382D]/78">
              Reopen, edit, or download any Yearmark you have created. Every edition is preserved
              separately on this device.
            </p>
          </div>

          <button
            type="button"
            onClick={onCreateNew}
            className="self-start sm:self-auto inline-flex items-center gap-2 whitespace-nowrap shrink-0 px-5 py-3 rounded-lg bg-[#164B36] text-white text-[14.5px] font-medium hover:bg-[#113C2B] transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Create Another Yearmark</span>
          </button>
        </div>

        {editions.length === 0 ? (
          <div className="mt-10 rounded-2xl bg-white border border-[#26382D]/10 p-10 sm:p-14 text-center max-w-2xl">
            <h2 className="font-display text-2xl font-semibold text-[#164B36]">
              Your shelf is ready for its first edition
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#26382D]/75">
              You have not saved a Yearmark yet. Take a few quiet minutes to reflect on your year
              and create your first personal edition.
            </p>
            <button
              type="button"
              onClick={onCreateNew}
              className="mt-7 inline-flex items-center gap-2 whitespace-nowrap px-6 py-3 rounded-lg bg-[#164B36] text-white text-[14.5px] font-medium hover:bg-[#113C2B] transition-colors cursor-pointer"
            >
              <span>Create My Yearmark</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
            {editions.map((edition) => {
              const createdLabel = new Date(edition.generatedAt).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              });
              const updatedLabel = edition.updatedAt
                ? new Date(edition.updatedAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })
                : null;

              return (
                <article
                  key={edition.id}
                  className="rounded-2xl bg-white border border-[#26382D]/10 p-6 sm:p-8 flex flex-col justify-between transition-colors hover:border-[#164B36]/30"
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-[#26382D]/10">
                      <div className="flex items-baseline gap-3 min-w-0">
                        <span className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#164B36] tabular-nums shrink-0">
                          {edition.year}
                        </span>
                        <span className="text-[14.5px] font-medium text-[#26382D] truncate">
                          {edition.displayName || 'Personal Edition'}
                        </span>
                      </div>
                      <span className="text-[12.5px] text-[#26382D]/60 whitespace-nowrap shrink-0 tabular-nums">
                        Created {createdLabel}
                        {updatedLabel ? ` · Edited ${updatedLabel}` : ''}
                      </span>
                    </div>

                    <p className="mt-4 font-display text-[16px] leading-[1.6] text-[#26382D]/88">
                      &ldquo;{edition.oneSentenceSummary}&rdquo;
                    </p>
                  </div>

                  <div className="mt-6 pt-5 border-t border-[#26382D]/10 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onOpenEdition(edition)}
                      className="inline-flex items-center gap-2 whitespace-nowrap px-4 py-2.5 rounded-lg bg-[#164B36] text-white text-[13.5px] font-medium hover:bg-[#113C2B] transition-colors cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Open Yearmark</span>
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onEditEdition(edition)}
                        className="inline-flex items-center gap-1.5 whitespace-nowrap px-3.5 py-2 rounded-lg border border-[#26382D]/16 text-[13.5px] font-medium text-[#26382D] hover:bg-[#F4F1E8] transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteEdition(edition)}
                        aria-label={`Delete ${edition.year} ${edition.displayName || 'Personal Edition'}`}
                        className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#26382D]/14 text-[#26382D]/65 hover:text-[#7A2E2E] hover:border-[#7A2E2E]/35 hover:bg-[#FDF2F2] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
