import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AppView } from '../types/yearmark';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  currentView: AppView;
  savedEditionsCount: number;
  onNavigateHome: (sectionId?: string) => void;
  onStartNewYearmark: () => void;
  onViewEditions: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  savedEditionsCount,
  onNavigateHome,
  onStartNewYearmark,
  onViewEditions,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSectionClick = (sectionId?: string) => {
    setMobileMenuOpen(false);
    onNavigateHome(sectionId);
  };

  const handleStartClick = () => {
    setMobileMenuOpen(false);
    onStartNewYearmark();
  };

  const handleEditionsClick = () => {
    setMobileMenuOpen(false);
    onViewEditions();
  };

  const editionsLabel =
    savedEditionsCount > 0 ? `My Yearmarks (${savedEditionsCount})` : 'My Yearmarks';

  return (
    <header className="no-print sticky top-0 z-40 bg-[#F4F1E8]/95 backdrop-blur-sm border-b border-[#26382D]/10">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 lg:px-12 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => handleSectionClick()}
          className="inline-flex items-center whitespace-nowrap shrink-0 rounded-md py-1 text-left transition-opacity hover:opacity-85 cursor-pointer"
          aria-label="Yearmark home"
        >
          <BrandLogo variant="forest" />
        </button>

        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-8 text-[14px] font-medium text-[#26382D]/80"
        >
          <button
            type="button"
            onClick={() => handleSectionClick('how-it-works')}
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#164B36] underline-offset-4 hover:underline transition-colors cursor-pointer"
          >
            How It Works
          </button>
          <button
            type="button"
            onClick={() => handleSectionClick('preview')}
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#164B36] underline-offset-4 hover:underline transition-colors cursor-pointer"
          >
            Sample Recap
          </button>
          <button
            type="button"
            onClick={() => handleSectionClick('why-reflect')}
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#164B36] underline-offset-4 hover:underline transition-colors cursor-pointer"
          >
            Why Reflect
          </button>
          {savedEditionsCount > 0 && (
            <button
              type="button"
              onClick={handleEditionsClick}
              className={`whitespace-nowrap shrink-0 py-1 underline-offset-4 hover:underline transition-colors tabular-nums cursor-pointer ${
                currentView === 'editions' || currentView === 'results'
                  ? 'text-[#164B36] font-semibold underline'
                  : 'hover:text-[#164B36]'
              }`}
            >
              {editionsLabel}
            </button>
          )}
        </nav>

        <div className="hidden md:flex items-center shrink-0">
          <button
            type="button"
            onClick={handleStartClick}
            className="whitespace-nowrap shrink-0 px-5 py-2.5 rounded-lg bg-[#164B36] text-white text-[14px] font-medium hover:bg-[#113C2B] transition-colors cursor-pointer"
          >
            Create My Yearmark
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-[#164B36] hover:bg-[#164B36]/8 transition-colors cursor-pointer"
          aria-expanded={mobileMenuOpen}
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#26382D]/10 bg-[#F4F1E8] px-5 py-5">
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => handleSectionClick('how-it-works')}
              className="w-full text-left px-3 py-3 rounded-lg text-[15px] font-medium text-[#26382D] hover:bg-[#164B36]/6 transition-colors cursor-pointer"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => handleSectionClick('preview')}
              className="w-full text-left px-3 py-3 rounded-lg text-[15px] font-medium text-[#26382D] hover:bg-[#164B36]/6 transition-colors cursor-pointer"
            >
              Sample Recap
            </button>
            <button
              type="button"
              onClick={() => handleSectionClick('why-reflect')}
              className="w-full text-left px-3 py-3 rounded-lg text-[15px] font-medium text-[#26382D] hover:bg-[#164B36]/6 transition-colors cursor-pointer"
            >
              Why Reflect
            </button>
            {savedEditionsCount > 0 && (
              <button
                type="button"
                onClick={handleEditionsClick}
                className="w-full text-left px-3 py-3 rounded-lg text-[15px] font-medium text-[#164B36] hover:bg-[#164B36]/6 transition-colors tabular-nums cursor-pointer"
              >
                {editionsLabel}
              </button>
            )}
            <div className="pt-3 mt-2 border-t border-[#26382D]/10">
              <button
                type="button"
                onClick={handleStartClick}
                className="w-full py-3 px-5 rounded-lg bg-[#164B36] text-white text-[15px] font-medium hover:bg-[#113C2B] transition-colors cursor-pointer"
              >
                Create My Yearmark
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};
