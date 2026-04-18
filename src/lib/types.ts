export type NeedLevel = "high" | "low" | "blocked";

export type QualityTier = "good" | "mixed" | "risky";

export interface DemandItem {
  id: string;
  label: string;
}

export interface LineItemQualityState {
  profileId: string;
  profileTitle: string;
  answers: Record<string, boolean>;
  tier: QualityTier;
  message: string;
}

export interface PlannedLineItem {
  id: string;
  category: string;
  quantity: number;
  unit?: string;
  /** Per-line resale checklist completed in-plan (dialog) */
  lineQuality?: LineItemQualityState;
}

export interface QualityAnswers {
  clothesClean: boolean | null;
  electronicsWorking: boolean | null;
  stainsTearsMissing: boolean | null;
  shoesPairedWearable: boolean | null;
}

export interface DonationSubmission {
  id: string;
  createdAt: string;
  items: PlannedLineItem[];
  dropoffDate: string;
  arrivalTime: string;
  locationId: string;
  locationLabel: string;
  condition: string;
  qualityAnswers: QualityAnswers;
  qualityTier: QualityTier;
  qualityMessage: string;
}

export interface LocationOption {
  id: string;
  label: string;
}

/** Richer record for donor search + partner badge; `label` stays the display line for confirmations */
export interface PartnerDonationCenter extends LocationOption {
  city: string;
  /** One-line intake note */
  line: string;
  /** Search facets: specialties, materials, programs */
  tags: string[];
}
