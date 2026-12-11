export type AppView = 'landing' | 'reflect' | 'results' | 'editions';

export interface ReflectionInput {
  displayName: string;
  year: number;
  biggestAchievement: string;
  memorableMoments: string;
  biggestChallenge: string;
  lessonsLearned: string;
  gratitude: string;
  lookingAhead: string;
}

export interface RecapSectionContent {
  title: string;
  lead: string;
  paragraphs: string[];
  highlight?: string;
}

export interface YearmarkRecap {
  id: string;
  year: number;
  displayName: string;
  generatedAt: string;
  updatedAt?: string;
  isSample?: boolean;
  generationSource: 'mock' | 'netlify-ai-gateway';
  oneSentenceSummary: string;
  proudestMoments?: RecapSectionContent;
  momentsWorthRemembering?: RecapSectionContent;
  challengesOvercame?: RecapSectionContent;
  lessonsLearned?: RecapSectionContent;
  gratitude?: RecapSectionContent;
  noteToFutureSelf: {
    salutation: string;
    paragraphs: string[];
    closing: string;
  };
  sourceReflections: ReflectionInput;
}

export interface SavedDraftState {
  reflection: ReflectionInput;
  currentStep: number;
  editingRecapId: string | null;
  editingCreatedAt: string | null;
  updatedAt: string;
}

export interface GenerateYearmarkRequest {
  reflection: ReflectionInput;
}

export interface GenerateYearmarkResponse {
  recap: YearmarkRecap;
}

export const DEFAULT_YEAR = 2026;

export const AVAILABLE_YEARS = [2027, 2026, 2025, 2024, 2023, 2022, 2021, 2020];

export const EMPTY_REFLECTION: ReflectionInput = {
  displayName: '',
  year: DEFAULT_YEAR,
  biggestAchievement: '',
  memorableMoments: '',
  biggestChallenge: '',
  lessonsLearned: '',
  gratitude: '',
  lookingAhead: '',
};

export function countFilledReflectionFields(reflection: ReflectionInput): number {
  const fields = [
    reflection.biggestAchievement,
    reflection.memorableMoments,
    reflection.biggestChallenge,
    reflection.lessonsLearned,
    reflection.gratitude,
    reflection.lookingAhead,
  ];
  return fields.filter((value) => value.trim().length > 0).length;
}
