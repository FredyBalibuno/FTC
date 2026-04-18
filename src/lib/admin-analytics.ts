import type { DonationSubmission } from "./types";

export function submissionsForDays(
  submissions: DonationSubmission[],
  days: string[],
): DonationSubmission[] {
  const set = new Set(days);
  return submissions.filter((s) => set.has(s.dropoffDate));
}

export function aggregateCategories(
  submissions: DonationSubmission[],
  limit = 8,
): { name: string; count: number }[] {
  const map = new Map<string, number>();
  for (const s of submissions) {
    for (const i of s.items) {
      const key = i.category.trim() || "Uncategorized";
      map.set(key, (map.get(key) ?? 0) + i.quantity);
    }
  }
  return [...map.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

export function totalPlannedItems(submissions: DonationSubmission[]): number {
  return submissions.reduce(
    (acc, s) => acc + s.items.reduce((a, i) => a + i.quantity, 0),
    0,
  );
}

export function unsellableRiskEstimate(submissions: DonationSubmission[]): number {
  let riskUnits = 0;
  for (const s of submissions) {
    const tierWeight = s.qualityTier === "risky" ? 0.45 : s.qualityTier === "mixed" ? 0.22 : 0.08;
    const qty = s.items.reduce((a, i) => a + i.quantity, 0);
    riskUnits += qty * tierWeight;
  }
  return Math.round(riskUnits);
}

export function qualitySplit(submissions: DonationSubmission[]): {
  resaleReadyPct: number;
  inspectionPct: number;
} {
  if (!submissions.length) return { resaleReadyPct: 72, inspectionPct: 28 };
  const good = submissions.filter((s) => s.qualityTier === "good").length;
  const mixed = submissions.filter((s) => s.qualityTier === "mixed").length;
  const risky = submissions.filter((s) => s.qualityTier === "risky").length;
  const n = submissions.length;
  const resaleReadyPct = Math.min(100, Math.max(8, (good / n) * 100 + (mixed / n) * 55));
  const inspectionPct = Math.min(100, Math.max(5, (mixed / n) * 45 + (risky / n) * 100));
  return { resaleReadyPct, inspectionPct };
}

export function topRiskCategories(submissions: DonationSubmission[]): { label: string; value: number }[] {
  const risky = submissions.filter((s) => s.qualityTier !== "good");
  if (!risky.length) {
    return [
      { label: "Electronics (non-working)", value: 34 },
      { label: "Textiles (stains / tears)", value: 28 },
      { label: "Incomplete sets", value: 18 },
    ];
  }
  const map = new Map<string, number>();
  for (const s of risky) {
    for (const i of s.items) {
      map.set(i.category, (map.get(i.category) ?? 0) + i.quantity);
    }
  }
  const total = [...map.values()].reduce((a, b) => a + b, 0) || 1;
  return [...map.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([label, v]) => ({ label, value: Math.round((v / total) * 100) }));
}

export function busiestArrivalBuckets(submissions: DonationSubmission[]): { hour: string; load: number }[] {
  const labels = ["9a", "10a", "11a", "12p", "1p", "2p", "3p", "4p", "5p"];
  const base = [12, 16, 22, 28, 34, 40, 36, 24, 14];
  const loads = labels.map((h, i) => ({ hour: h, load: base[i] ?? 10 }));

  const hourToIndex = (hh: number) => {
    const clamped = Math.min(17, Math.max(9, hh));
    return clamped - 9;
  };

  for (const s of submissions) {
    const [hStr] = s.arrivalTime.split(":");
    const h = Number(hStr);
    if (!Number.isFinite(h)) continue;
    const idx = hourToIndex(h);
    loads[idx].load += 3 + Math.min(5, s.items.reduce((a, i) => a + i.quantity, 0) / 8);
  }

  const max = Math.max(...loads.map((l) => l.load), 1);
  return loads.map((l) => ({ hour: l.hour, load: Math.round((l.load / max) * 100) }));
}
