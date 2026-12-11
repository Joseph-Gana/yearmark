import React, { useEffect, useState } from 'react';
import { ConfirmModal } from './components/ConfirmModal';
import { LandingPage } from './components/LandingPage';
import { Navbar } from './components/Navbar';
import { ReflectionForm } from './components/ReflectionForm';
import { ResultsPage } from './components/ResultsPage';
import { SavedEditionsList } from './components/SavedEditionsList';
import {
  addSavedEdition,
  clearAllYearmarkData,
  clearSavedDraft,
  deleteSavedEdition,
  loadSavedDraft,
  loadSavedEditions,
  saveDraft,
  updateSavedEdition,
} from './services/storage';
import { generateYearmark, SAMPLE_RECAP } from './services/yearmarkService';
import {
  AppView,
  countFilledReflectionFields,
  EMPTY_REFLECTION,
  ReflectionInput,
  YearmarkRecap,
} from './types/yearmark';

type ModalState =
  | { type: 'clear-all' }
  | { type: 'clear-draft' }
  | { type: 'delete-edition'; edition: YearmarkRecap }
  | null;

export function App() {
  const [view, setView] = useState<AppView>('landing');

  const [initialDraft] = useState(() => loadSavedDraft());
  const [reflection, setReflection] = useState<ReflectionInput>(() =>
    initialDraft ? initialDraft.reflection : { ...EMPTY_REFLECTION }
  );
  const [currentStep, setCurrentStep] = useState<number>(() =>
    initialDraft ? initialDraft.currentStep : 0
  );
  const [editingRecapId, setEditingRecapId] = useState<string | null>(() =>
    initialDraft ? initialDraft.editingRecapId : null
  );
  const [editingCreatedAt, setEditingCreatedAt] = useState<string | null>(() =>
    initialDraft ? initialDraft.editingCreatedAt : null
  );
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(() =>
    initialDraft ? initialDraft.updatedAt : null
  );

  const [savedEditions, setSavedEditions] = useState<YearmarkRecap[]>(() => loadSavedEditions());
  const [activeRecap, setActiveRecap] = useState<YearmarkRecap | null>(() => {
    const existing = loadSavedEditions();
    return existing[0] ?? null;
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [modalState, setModalState] = useState<ModalState>(null);

  const hasSavedDraft =
    countFilledReflectionFields(reflection) > 0 || reflection.displayName.trim().length > 0;

  // Autosave unfinished draft entries & editing target without touching saved editions
  useEffect(() => {
    const hasContent =
      countFilledReflectionFields(reflection) > 0 ||
      reflection.displayName.trim().length > 0 ||
      reflection.year !== EMPTY_REFLECTION.year ||
      currentStep > 0 ||
      editingRecapId !== null;

    if (!hasContent) return;

    const ok = saveDraft(reflection, currentStep, editingRecapId, editingCreatedAt);
    if (ok) {
      setLastSavedAt(new Date().toISOString());
    }
  }, [reflection, currentStep, editingRecapId, editingCreatedAt]);

  const navigateToLanding = (sectionId?: string) => {
    setView('landing');
    if (sectionId) {
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  /**
   * Starts a brand-new Yearmark with a completely blank reflection form.
   * Preserves all previously saved Yearmark editions in localStorage.
   */
  const handleStartNewYearmark = () => {
    clearSavedDraft();
    setReflection({ ...EMPTY_REFLECTION });
    setCurrentStep(0);
    setEditingRecapId(null);
    setEditingCreatedAt(null);
    setLastSavedAt(null);
    setGenerationError(null);
    setView('reflect');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResumeDraft = () => {
    setGenerationError(null);
    setView('reflect');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleViewEditions = () => {
    setView('editions');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenEdition = (edition: YearmarkRecap) => {
    setActiveRecap(edition);
    setView('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleViewSampleRecap = () => {
    setActiveRecap(SAMPLE_RECAP);
    setView('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEditEdition = (edition: YearmarkRecap) => {
    if (edition.isSample) return;
    const clonedReflections: ReflectionInput = { ...edition.sourceReflections };
    setReflection(clonedReflections);
    setCurrentStep(1);
    setEditingRecapId(edition.id);
    setEditingCreatedAt(edition.generatedAt);
    setGenerationError(null);
    saveDraft(clonedReflections, 1, edition.id, edition.generatedAt);
    setView('reflect');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEditActiveReflections = () => {
    if (!activeRecap || activeRecap.isSample) return;
    handleEditEdition(activeRecap);
  };

  const handleGenerate = async () => {
    setGenerationError(null);
    setIsGenerating(true);
    try {
      const isEditingExisting = Boolean(editingRecapId);
      const recap = await generateYearmark(reflection, {
        existingId: editingRecapId,
        createdAt: editingCreatedAt,
      });

      const nextEditions = isEditingExisting
        ? updateSavedEdition(recap)
        : addSavedEdition(recap);

      clearSavedDraft();
      setSavedEditions(nextEditions);
      setActiveRecap(recap);
      setReflection({ ...EMPTY_REFLECTION });
      setCurrentStep(0);
      setEditingRecapId(null);
      setEditingCreatedAt(null);
      setLastSavedAt(null);
      setView('results');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Something went wrong while creating your Yearmark. Please try again.';
      setGenerationError(message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleConfirmModal = () => {
    if (!modalState) return;

    if (modalState.type === 'clear-all') {
      clearAllYearmarkData();
      setReflection({ ...EMPTY_REFLECTION });
      setCurrentStep(0);
      setEditingRecapId(null);
      setEditingCreatedAt(null);
      setLastSavedAt(null);
      setSavedEditions([]);
      setActiveRecap(null);
      setGenerationError(null);
      setView('landing');
    } else if (modalState.type === 'clear-draft') {
      clearSavedDraft();
      setReflection({ ...EMPTY_REFLECTION });
      setCurrentStep(0);
      setEditingRecapId(null);
      setEditingCreatedAt(null);
      setLastSavedAt(null);
      setGenerationError(null);
    } else if (modalState.type === 'delete-edition') {
      const targetId = modalState.edition.id;
      const nextEditions = deleteSavedEdition(targetId);
      setSavedEditions(nextEditions);

      if (activeRecap?.id === targetId) {
        setActiveRecap(nextEditions[0] ?? null);
        if (view === 'results') {
          setView(nextEditions.length > 0 ? 'editions' : 'landing');
        }
      }
      if (editingRecapId === targetId) {
        setEditingRecapId(null);
        setEditingCreatedAt(null);
      }
    }
    setModalState(null);
  };

  const getModalConfig = () => {
    if (!modalState) return null;
    if (modalState.type === 'clear-all') {
      return {
        title: 'Clear all saved Yearmark data?',
        description:
          'This will remove all saved Yearmark editions and any unfinished reflection draft from this browser. This action cannot be undone.',
        confirmLabel: 'Clear all data',
        destructive: true,
      };
    }
    if (modalState.type === 'clear-draft') {
      return {
        title: 'Clear current reflection draft?',
        description:
          'This will reset all fields in the reflection form so you can begin with a clean slate. Your previously saved Yearmarks will not be affected.',
        confirmLabel: 'Clear draft',
        destructive: true,
      };
    }
    const label = `${modalState.edition.year} ${
      modalState.edition.displayName || 'Personal Edition'
    }`;
    return {
      title: `Delete ${label}?`,
      description:
        'This will permanently remove this saved Yearmark edition from your browser. Other saved editions will remain untouched.',
      confirmLabel: 'Delete edition',
      destructive: true,
    };
  };

  const activeModalConfig = getModalConfig();

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F1E8] text-[#26382D]">
      <Navbar
        currentView={view}
        savedEditionsCount={savedEditions.length}
        onNavigateHome={navigateToLanding}
        onStartNewYearmark={handleStartNewYearmark}
        onViewEditions={handleViewEditions}
      />

      <main className="flex-1">
        {view === 'landing' && (
          <LandingPage
            hasSavedDraft={hasSavedDraft}
            savedDraftYear={hasSavedDraft ? reflection.year : null}
            isEditingDraft={Boolean(editingRecapId)}
            savedEditions={savedEditions}
            onStartNewYearmark={handleStartNewYearmark}
            onResumeDraft={handleResumeDraft}
            onOpenEdition={handleOpenEdition}
            onEditEdition={handleEditEdition}
            onDeleteEdition={(edition) => setModalState({ type: 'delete-edition', edition })}
            onViewEditions={handleViewEditions}
            onViewSampleRecap={handleViewSampleRecap}
            onRequestClearData={() => setModalState({ type: 'clear-all' })}
          />
        )}

        {view === 'editions' && (
          <SavedEditionsList
            isStandaloneView
            editions={savedEditions}
            onOpenEdition={handleOpenEdition}
            onEditEdition={handleEditEdition}
            onDeleteEdition={(edition) => setModalState({ type: 'delete-edition', edition })}
            onCreateNew={handleStartNewYearmark}
          />
        )}

        {view === 'reflect' && (
          <ReflectionForm
            reflection={reflection}
            currentStep={currentStep}
            lastSavedAt={lastSavedAt}
            isEditingExisting={Boolean(editingRecapId)}
            isGenerating={isGenerating}
            generationError={generationError}
            onChangeReflection={setReflection}
            onStepChange={setCurrentStep}
            onGenerate={handleGenerate}
            onRequestClearDraft={() => setModalState({ type: 'clear-draft' })}
            onBackHome={() => navigateToLanding()}
          />
        )}

        {view === 'results' && (
          <ResultsPage
            recap={activeRecap}
            savedEditionsCount={savedEditions.length}
            onEditReflections={handleEditActiveReflections}
            onCreateAnother={handleStartNewYearmark}
            onStartFromSample={handleStartNewYearmark}
            onViewEditions={handleViewEditions}
            onBackHome={() => navigateToLanding()}
          />
        )}
      </main>

      <ConfirmModal
        open={Boolean(activeModalConfig)}
        title={activeModalConfig?.title ?? ''}
        description={activeModalConfig?.description ?? ''}
        confirmLabel={activeModalConfig?.confirmLabel ?? 'Confirm'}
        destructive={activeModalConfig?.destructive ?? false}
        onConfirm={handleConfirmModal}
        onCancel={() => setModalState(null)}
      />
    </div>
  );
}

export default App;
