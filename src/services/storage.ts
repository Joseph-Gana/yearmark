import {
  DEFAULT_YEAR,
  EMPTY_REFLECTION,
  ReflectionInput,
  SavedDraftState,
  YearmarkRecap,
} from '../types/yearmark';

const DRAFT_STORAGE_KEY = 'yearmark:draft:v1';
const EDITIONS_STORAGE_KEY = 'yearmark:editions:v1';
const LEGACY_RECAP_STORAGE_KEY = 'yearmark:recap:v1';

function isStorageAvailable(): boolean {
  try {
    const testKey = '__yearmark_storage_test__';
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

function normalizeReflection(raw: unknown, fallbackYear = DEFAULT_YEAR): ReflectionInput {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Partial<ReflectionInput>;
  const year =
    typeof r.year === 'number' && Number.isInteger(r.year) && r.year >= 1950 && r.year <= 2100
      ? r.year
      : fallbackYear;

  return {
    displayName: typeof r.displayName === 'string' ? r.displayName : '',
    year,
    biggestAchievement: typeof r.biggestAchievement === 'string' ? r.biggestAchievement : '',
    memorableMoments: typeof r.memorableMoments === 'string' ? r.memorableMoments : '',
    biggestChallenge: typeof r.biggestChallenge === 'string' ? r.biggestChallenge : '',
    lessonsLearned: typeof r.lessonsLearned === 'string' ? r.lessonsLearned : '',
    gratitude: typeof r.gratitude === 'string' ? r.gratitude : '',
    lookingAhead: typeof r.lookingAhead === 'string' ? r.lookingAhead : '',
  };
}

function normalizeRecap(raw: unknown): YearmarkRecap | null {
  if (!raw || typeof raw !== 'object') return null;
  const parsed = raw as Partial<YearmarkRecap>;
  if (
    typeof parsed.id !== 'string' ||
    !parsed.id.trim() ||
    typeof parsed.year !== 'number' ||
    typeof parsed.oneSentenceSummary !== 'string' ||
    !parsed.noteToFutureSelf
  ) {
    return null;
  }

  return {
    ...(parsed as YearmarkRecap),
    displayName: typeof parsed.displayName === 'string' ? parsed.displayName : '',
    generatedAt:
      typeof parsed.generatedAt === 'string' ? parsed.generatedAt : new Date().toISOString(),
    isSample: false,
    generationSource:
      parsed.generationSource === 'netlify-ai-gateway' ? 'netlify-ai-gateway' : 'mock',
    sourceReflections: parsed.sourceReflections
      ? normalizeReflection(parsed.sourceReflections, parsed.year)
      : {
          ...EMPTY_REFLECTION,
          year: parsed.year,
          displayName: typeof parsed.displayName === 'string' ? parsed.displayName : '',
        },
  };
}

export function loadSavedDraft(): SavedDraftState | null {
  if (!isStorageAvailable()) return null;
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedDraftState>;
    if (!parsed || typeof parsed !== 'object' || !parsed.reflection) {
      return null;
    }

    return {
      reflection: normalizeReflection(parsed.reflection),
      currentStep:
        typeof parsed.currentStep === 'number' && parsed.currentStep >= 0 && parsed.currentStep <= 4
          ? parsed.currentStep
          : 0,
      editingRecapId: typeof parsed.editingRecapId === 'string' ? parsed.editingRecapId : null,
      editingCreatedAt:
        typeof parsed.editingCreatedAt === 'string' ? parsed.editingCreatedAt : null,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function saveDraft(
  reflection: ReflectionInput,
  currentStep: number,
  editingRecapId: string | null = null,
  editingCreatedAt: string | null = null
): boolean {
  if (!isStorageAvailable()) return false;
  try {
    const payload: SavedDraftState = {
      reflection,
      currentStep,
      editingRecapId,
      editingCreatedAt,
      updatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function clearSavedDraft(): void {
  if (!isStorageAvailable()) return;
  try {
    window.localStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch {
    // Ignore storage removal errors
  }
}

function writeEditions(editions: YearmarkRecap[]): boolean {
  if (!isStorageAvailable()) return false;
  try {
    window.localStorage.setItem(EDITIONS_STORAGE_KEY, JSON.stringify(editions));
    return true;
  } catch {
    return false;
  }
}

/**
 * Loads all saved Yearmark editions from localStorage.
 * Automatically migrates any legacy single-recap record (`yearmark:recap:v1`)
 * into the multi-edition list without data loss.
 */
export function loadSavedEditions(): YearmarkRecap[] {
  if (!isStorageAvailable()) return [];
  try {
    let editions: YearmarkRecap[] = [];
    const rawEditions = window.localStorage.getItem(EDITIONS_STORAGE_KEY);
    if (rawEditions) {
      const parsed = JSON.parse(rawEditions);
      if (Array.isArray(parsed)) {
        editions = parsed
          .map((item) => normalizeRecap(item))
          .filter((item): item is YearmarkRecap => Boolean(item));
      }
    }

    // Migrate legacy single saved recap if present
    const rawLegacy = window.localStorage.getItem(LEGACY_RECAP_STORAGE_KEY);
    if (rawLegacy) {
      try {
        const legacyRecap = normalizeRecap(JSON.parse(rawLegacy));
        if (legacyRecap && !editions.some((e) => e.id === legacyRecap.id)) {
          editions = [legacyRecap, ...editions];
          writeEditions(editions);
        }
        window.localStorage.removeItem(LEGACY_RECAP_STORAGE_KEY);
      } catch {
        // Ignore malformed legacy entry
      }
    }

    return editions.sort(
      (a, b) => new Date(b.generatedAt).getTime() - new Date(a.generatedAt).getTime()
    );
  } catch {
    return [];
  }
}

export function addSavedEdition(recap: YearmarkRecap): YearmarkRecap[] {
  const existing = loadSavedEditions();
  if (recap.isSample) return existing;

  const next = [recap, ...existing.filter((item) => item.id !== recap.id)];
  writeEditions(next);
  return next;
}

export function updateSavedEdition(updatedRecap: YearmarkRecap): YearmarkRecap[] {
  const existing = loadSavedEditions();
  if (updatedRecap.isSample) return existing;

  const found = existing.some((item) => item.id === updatedRecap.id);
  const next = found
    ? existing.map((item) => (item.id === updatedRecap.id ? updatedRecap : item))
    : [updatedRecap, ...existing];

  writeEditions(next);
  return next;
}

export function deleteSavedEdition(editionId: string): YearmarkRecap[] {
  const existing = loadSavedEditions();
  const next = existing.filter((item) => item.id !== editionId);
  writeEditions(next);
  return next;
}

export function clearAllYearmarkData(): void {
  clearSavedDraft();
  if (!isStorageAvailable()) return;
  try {
    window.localStorage.removeItem(EDITIONS_STORAGE_KEY);
    window.localStorage.removeItem(LEGACY_RECAP_STORAGE_KEY);
  } catch {
    // Ignore storage removal errors
  }
}
