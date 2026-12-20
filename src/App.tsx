import { useEffect, useState } from 'react';
import { CaseBriefSection } from './components/CaseBriefSection';
import { ComparisonMatrixSection } from './components/ComparisonMatrixSection';
import { DecisionBriefSection } from './components/DecisionBriefSection';
import { LnpExplorerSection } from './components/LnpExplorerSection';
import { PrintSummaryModal } from './components/PrintSummaryModal';
import { ReflectionChecklistSection } from './components/ReflectionChecklistSection';
import { TopBar } from './components/TopBar';
import { INITIAL_STATE } from './data/caseContent';
import type {
  CaseStudyState,
  DecisionDraft,
  ExplorerParams,
  PillarId,
  RubricRating,
  StudentProfile,
} from './types/caseStudy';

const STORAGE_KEY = 'nanoscale-lab-brief-v1';

function loadSavedState(): CaseStudyState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<CaseStudyState>;
    return {
      ...INITIAL_STATE,
      ...parsed,
      profile: { ...INITIAL_STATE.profile, ...(parsed.profile ?? {}) },
      explorer: { ...INITIAL_STATE.explorer, ...(parsed.explorer ?? {}) },
      decision: { ...INITIAL_STATE.decision, ...(parsed.decision ?? {}) },
      rubricRatings: { ...INITIAL_STATE.rubricRatings, ...(parsed.rubricRatings ?? {}) },
      pillarNotes: { ...INITIAL_STATE.pillarNotes, ...(parsed.pillarNotes ?? {}) },
      checkedEvidenceIds: Array.isArray(parsed.checkedEvidenceIds)
        ? parsed.checkedEvidenceIds
        : [],
    };
  } catch {
    return INITIAL_STATE;
  }
}

function formatTimeNow(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function App() {
  const [state, setState] = useState<CaseStudyState>(() => loadSavedState());
  const [isPrintOpen, setIsPrintOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('case-brief');

  // Auto-save to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota or privacy-mode restrictions
    }
  }, [state]);

  // Track visible section for subtle top-bar underline
  useEffect(() => {
    const ids = ['case-brief', 'explorer', 'decision', 'compare', 'reflection'];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0 || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.25, 0.5] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const updateExplorer = (explorer: ExplorerParams) => {
    setState((prev) => ({
      ...prev,
      explorer,
      lastSavedAt: formatTimeNow(),
    }));
  };

  const updateDecision = (patch: Partial<DecisionDraft>) => {
    setState((prev) => ({
      ...prev,
      decision: { ...prev.decision, ...patch },
      lastSavedAt: formatTimeNow(),
    }));
  };

  const setRubricRating = (criterionId: string, rating: RubricRating) => {
    setState((prev) => ({
      ...prev,
      rubricRatings: { ...prev.rubricRatings, [criterionId]: rating },
      lastSavedAt: formatTimeNow(),
    }));
  };

  const toggleEvidence = (evidenceId: string) => {
    setState((prev) => {
      const exists = prev.checkedEvidenceIds.includes(evidenceId);
      const next = exists
        ? prev.checkedEvidenceIds.filter((id) => id !== evidenceId)
        : [...prev.checkedEvidenceIds, evidenceId];
      return {
        ...prev,
        checkedEvidenceIds: next,
        lastSavedAt: formatTimeNow(),
      };
    });
  };

  const updatePillarNote = (pillarId: PillarId, note: string) => {
    setState((prev) => ({
      ...prev,
      pillarNotes: { ...prev.pillarNotes, [pillarId]: note },
      lastSavedAt: formatTimeNow(),
    }));
  };

  const updateReflection = (closingReflection: string) => {
    setState((prev) => ({
      ...prev,
      closingReflection,
      lastSavedAt: formatTimeNow(),
    }));
  };

  const updateProfile = (patch: Partial<StudentProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
      lastSavedAt: formatTimeNow(),
    }));
  };

  const resetWorkspace = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage access errors
    }
    setState({
      ...INITIAL_STATE,
      profile: { ...INITIAL_STATE.profile, date: new Date().toISOString().slice(0, 10) },
      lastSavedAt: null,
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <TopBar
        activeSection={activeSection}
        onPrintOpen={() => setIsPrintOpen(true)}
      />

      <main className={isPrintOpen ? 'no-print' : ''}>
        <CaseBriefSection
          mechanismStage={state.mechanismStage}
          onSelectStage={(mechanismStage) =>
            setState((prev) => ({ ...prev, mechanismStage }))
          }
          lastSavedAt={state.lastSavedAt}
        />

        <LnpExplorerSection
          params={state.explorer}
          onChangeParams={updateExplorer}
        />

        <DecisionBriefSection
          state={state}
          onUpdateDecision={updateDecision}
          onSetRubricRating={setRubricRating}
        />

        <ComparisonMatrixSection />

        <ReflectionChecklistSection
          state={state}
          onToggleEvidence={toggleEvidence}
          onUpdatePillarNote={updatePillarNote}
          onUpdateReflection={updateReflection}
          onPrintOpen={() => setIsPrintOpen(true)}
          onResetWorkspace={resetWorkspace}
        />
      </main>

      <footer className="no-print border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1380px] flex-col justify-between gap-2 px-6 py-6 text-xs text-slate-500 sm:flex-row sm:items-center lg:px-10">
          <p>
            Nanoscale Lab Brief · Nanoparticles: from lab design to human use
          </p>
          <p>
            Illustrative educational case study. Responses remain stored locally in this browser.
          </p>
        </div>
      </footer>

      <PrintSummaryModal
        isOpen={isPrintOpen}
        state={state}
        onClose={() => setIsPrintOpen(false)}
        onUpdateProfile={updateProfile}
      />
    </div>
  );
}
