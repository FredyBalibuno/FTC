"use client";

import {
  createContext,
  startTransition,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { DemandItem, DonationSubmission, PlannedLineItem } from "@/lib/types";
import {
  DEFAULT_HIGH_NEED,
  DEFAULT_LOW_NEED,
  DEFAULT_NOT_ACCEPTED,
  SEED_SUBMISSIONS,
} from "@/lib/mock-data";

const STORAGE_DEMAND = "dropiq-demand-v1";
const STORAGE_SUBMISSIONS = "dropiq-submissions-v1";

type DemandState = {
  highNeed: DemandItem[];
  lowNeed: DemandItem[];
  notAccepted: DemandItem[];
};

type DonationDraft = {
  items: PlannedLineItem[];
  dropoffDate: string;
  arrivalTime: string;
  locationId: string;
  condition: string;
};

const emptyDraft = (): DonationDraft => ({
  items: [],
  dropoffDate: new Date().toISOString().slice(0, 10),
  arrivalTime: "14:00",
  locationId: "main",
  condition: "Good — lightly used",
});

type DonationStoreValue = {
  demand: DemandState;
  setHighNeed: (items: DemandItem[]) => void;
  setLowNeed: (items: DemandItem[]) => void;
  setNotAccepted: (items: DemandItem[]) => void;
  submissions: DonationSubmission[];
  addSubmission: (submission: DonationSubmission) => void;
  resetSubmissionsToDemo: () => void;
  draft: DonationDraft;
  setDraft: (patch: Partial<DonationDraft>) => void;
  resetDraft: () => void;
  lastSubmissionId: string | null;
  setLastSubmissionId: (id: string | null) => void;
};

const DonationStoreContext = createContext<DonationStoreValue | null>(null);

function loadDemand(): DemandState {
  if (typeof window === "undefined") {
    return {
      highNeed: DEFAULT_HIGH_NEED,
      lowNeed: DEFAULT_LOW_NEED,
      notAccepted: DEFAULT_NOT_ACCEPTED,
    };
  }
  try {
    const raw = localStorage.getItem(STORAGE_DEMAND);
    if (!raw) throw new Error("empty");
    const parsed = JSON.parse(raw) as DemandState;
    if (!parsed.highNeed || !parsed.lowNeed || !parsed.notAccepted) throw new Error("bad");
    return parsed;
  } catch {
    return {
      highNeed: DEFAULT_HIGH_NEED,
      lowNeed: DEFAULT_LOW_NEED,
      notAccepted: DEFAULT_NOT_ACCEPTED,
    };
  }
}

function loadSubmissions(): DonationSubmission[] {
  if (typeof window === "undefined") return [...SEED_SUBMISSIONS];
  try {
    const raw = localStorage.getItem(STORAGE_SUBMISSIONS);
    if (!raw) return [...SEED_SUBMISSIONS];
    const parsed = JSON.parse(raw) as DonationSubmission[];
    if (!Array.isArray(parsed)) return [...SEED_SUBMISSIONS];
    return parsed.length ? parsed : [...SEED_SUBMISSIONS];
  } catch {
    return [...SEED_SUBMISSIONS];
  }
}

export function DonationStoreProvider({ children }: { children: React.ReactNode }) {
  const [demand, setDemand] = useState<DemandState>({
    highNeed: DEFAULT_HIGH_NEED,
    lowNeed: DEFAULT_LOW_NEED,
    notAccepted: DEFAULT_NOT_ACCEPTED,
  });
  const [submissions, setSubmissions] = useState<DonationSubmission[]>(SEED_SUBMISSIONS);
  const [draft, setDraftState] = useState<DonationDraft>(emptyDraft);
  const [lastSubmissionId, setLastSubmissionId] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    startTransition(() => {
      setDemand(loadDemand());
      setSubmissions(loadSubmissions());
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_DEMAND, JSON.stringify(demand));
  }, [demand, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_SUBMISSIONS, JSON.stringify(submissions));
  }, [submissions, hydrated]);

  const setHighNeed = useCallback((items: DemandItem[]) => {
    setDemand((d) => ({ ...d, highNeed: items }));
  }, []);
  const setLowNeed = useCallback((items: DemandItem[]) => {
    setDemand((d) => ({ ...d, lowNeed: items }));
  }, []);
  const setNotAccepted = useCallback((items: DemandItem[]) => {
    setDemand((d) => ({ ...d, notAccepted: items }));
  }, []);

  const addSubmission = useCallback((submission: DonationSubmission) => {
    setSubmissions((prev) => [submission, ...prev]);
    setLastSubmissionId(submission.id);
  }, []);

  const resetSubmissionsToDemo = useCallback(() => {
    setSubmissions([...SEED_SUBMISSIONS]);
    if (typeof window !== "undefined") {
      localStorage.removeItem(STORAGE_SUBMISSIONS);
    }
  }, []);

  const setDraft = useCallback((patch: Partial<DonationDraft>) => {
    setDraftState((d) => ({ ...d, ...patch }));
  }, []);

  const resetDraft = useCallback(() => {
    setDraftState(emptyDraft());
  }, []);

  const value = useMemo(
    () => ({
      demand,
      setHighNeed,
      setLowNeed,
      setNotAccepted,
      submissions,
      addSubmission,
      resetSubmissionsToDemo,
      draft,
      setDraft,
      resetDraft,
      lastSubmissionId,
      setLastSubmissionId,
    }),
    [
      demand,
      setHighNeed,
      setLowNeed,
      setNotAccepted,
      submissions,
      addSubmission,
      resetSubmissionsToDemo,
      draft,
      setDraft,
      resetDraft,
      lastSubmissionId,
    ],
  );

  return (
    <DonationStoreContext.Provider value={value}>{children}</DonationStoreContext.Provider>
  );
}

export function useDonationStore() {
  const ctx = useContext(DonationStoreContext);
  if (!ctx) throw new Error("useDonationStore must be used within DonationStoreProvider");
  return ctx;
}
