"use client";

import dynamic from "next/dynamic";
import { useMemo } from "react";
import { useDonationStore } from "@/context/donation-store";
import { MetricCard } from "@/components/dropiq/metric-card";
import { StaffingRecommendationCard } from "@/components/dropiq/staffing-recommendation-card";
import { QualityRiskCard } from "@/components/dropiq/quality-risk-card";
const CategoryMixChart = dynamic(
  () =>
    import("@/components/dropiq/category-mix-chart").then((m) => ({
      default: m.CategoryMixChart,
    })),
  {
    ssr: false,
    loading: () => <div className="h-64 w-full animate-pulse rounded-xl bg-muted/60" />,
  },
);

const BusyWindowsChart = dynamic(
  () =>
    import("@/components/dropiq/busy-windows-chart").then((m) => ({
      default: m.BusyWindowsChart,
    })),
  {
    ssr: false,
    loading: () => <div className="h-56 w-full animate-pulse rounded-xl bg-muted/60" />,
  },
);
import { DemandListEditor } from "@/components/dropiq/demand-list-editor";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { addDaysISO, todayISO } from "@/lib/dates";
import { formatStaffingReasoning, recommendStaffing } from "@/lib/staffing";
import {
  aggregateCategories,
  busiestArrivalBuckets,
  qualitySplit,
  submissionsForDays,
  topRiskCategories,
  totalPlannedItems,
  unsellableRiskEstimate,
} from "@/lib/admin-analytics";
import {
  AlertTriangle,
  CalendarClock,
  ClipboardList,
  LayoutDashboard,
  LineChart,
  Sparkles,
  Users,
} from "lucide-react";

export default function AdminDashboardPage() {
  const {
    submissions,
    demand,
    setHighNeed,
    setLowNeed,
    setNotAccepted,
    resetSubmissionsToDemo,
  } = useDonationStore();

  const today = todayISO();
  const tomorrow = addDaysISO(today, 1);

  const subsToday = useMemo(
    () => submissionsForDays(submissions, [today]),
    [submissions, today],
  );
  const subsTomorrow = useMemo(
    () => submissionsForDays(submissions, [tomorrow]),
    [submissions, tomorrow],
  );
  const subsCombined = useMemo(() => [...subsToday, ...subsTomorrow], [subsToday, subsTomorrow]);

  const itemsToday = totalPlannedItems(subsToday);
  const itemsTomorrow = totalPlannedItems(subsTomorrow);
  const donorsToday = subsToday.length;
  const donorsTomorrow = subsTomorrow.length;

  const categoryData = useMemo(() => aggregateCategories(subsCombined, 7), [subsCombined]);
  const riskUnits = useMemo(() => unsellableRiskEstimate(subsCombined), [subsCombined]);
  const quality = useMemo(() => qualitySplit(subsCombined), [subsCombined]);
  const risks = useMemo(() => topRiskCategories(subsCombined), [subsCombined]);
  const busy = useMemo(() => busiestArrivalBuckets(subsCombined), [subsCombined]);

  const staffTodayPm = useMemo(
    () =>
      recommendStaffing({
        submissions: subsToday.length ? subsToday : submissions,
        day: today,
        shift: "afternoon",
      }),
    [subsToday, submissions, today],
  );

  const staffTomorrowAm = useMemo(
    () =>
      recommendStaffing({
        submissions: subsTomorrow.length ? subsTomorrow : submissions,
        day: tomorrow,
        shift: "morning",
      }),
    [subsTomorrow, submissions, tomorrow],
  );

  const topCategoryLabel = categoryData[0]?.name ?? "General merchandise";
  const clothingHeavy = categoryData.some(
    (c) =>
      /cloth|shirt|jacket|shoe|coat|textile/i.test(c.name) && c.count >= 12,
  );

  const recommendations = useMemo(() => {
    const peak = [...busy].sort((a, b) => b.load - a.load)[0]?.hour ?? "2p";
    const lines: string[] = [];
    lines.push(`Schedule extra sorting staff around ${peak} when arrivals concentrate.`);
    if (clothingHeavy) {
      lines.push("Expect a higher share of clothing today — keep textile carts staged near the dock.");
    } else {
      lines.push("Incoming mix looks balanced — keep a flexible pod open for mixed hardlines.");
    }
    if (demand.lowNeed.some((d) => /furniture|desk|chair/i.test(d.label))) {
      lines.push("Furniture is marked lower priority — push donor messaging toward smaller hardlines this week.");
    } else {
      lines.push("Review low-need tags weekly so donor guidance stays aligned with floor space.");
    }
    return lines;
  }, [busy, clothingHeavy, demand.lowNeed]);

  return (
    <div className="flex-1 bg-gradient-to-b from-muted/30 to-background">
      <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-primary">
              <LayoutDashboard className="size-3.5" />
              Operations dashboard
            </p>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Turn donor pre-logs into calmer, higher-impact days
            </h1>
            <p className="max-w-2xl text-muted-foreground">
              Every module below maps to the same three outcomes: fewer unsellable surprises, better
              staffing foresight, and donor guidance that matches the sales floor.
            </p>
          </div>
          <Button variant="outline" className="rounded-full" onClick={resetSubmissionsToDemo}>
            Reset demo data
          </Button>
        </div>

        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <CalendarClock className="size-5 text-primary" />
            <h2 className="text-lg font-semibold">Incoming donations overview</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <MetricCard
              title="Planned items · today"
              value={String(itemsToday)}
              subtitle="Across all pre-logged donors"
              icon={ClipboardList}
              trend={{ label: `${donorsToday} donors on the calendar`, positive: true }}
            />
            <MetricCard
              title="Planned items · tomorrow"
              value={String(itemsTomorrow)}
              subtitle="Helps overnight staging decisions"
              icon={LineChart}
            />
            <MetricCard
              title="Donors scheduled"
              value={`${donorsToday + donorsTomorrow}`}
              subtitle={`${donorsToday} today · ${donorsTomorrow} tomorrow`}
              icon={Users}
            />
            <MetricCard
              title="Unsellable-risk units (est.)"
              value={String(riskUnits)}
              subtitle="Weighted from quality self-check + categories"
              icon={AlertTriangle}
              trend={{ label: "Lower is better for dock throughput", positive: riskUnits < 40 }}
            />
          </div>
          <Card className="border-border/80 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base font-semibold">Top incoming categories (today + tomorrow)</CardTitle>
            </CardHeader>
            <CardContent>
              <CategoryMixChart data={categoryData} />
            </CardContent>
          </Card>
        </section>

        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="size-5 text-primary" />
            <h2 className="text-lg font-semibold">Workforce prediction</h2>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <StaffingRecommendationCard
              workers={staffTodayPm.workers}
              volumeLabel={staffTodayPm.label}
              shiftLabel="Today · afternoon dock"
              reasoning={formatStaffingReasoning({
                donors: staffTodayPm.donorCount,
                items: staffTodayPm.totalItems,
                complexityNote: staffTodayPm.complexityNote,
                workers: staffTodayPm.workers,
                shift: "afternoon",
              })}
            />
            <StaffingRecommendationCard
              workers={staffTomorrowAm.workers}
              volumeLabel={staffTomorrowAm.label}
              shiftLabel="Tomorrow · morning open"
              reasoning={formatStaffingReasoning({
                donors: staffTomorrowAm.donorCount,
                items: staffTomorrowAm.totalItems,
                complexityNote: staffTomorrowAm.complexityNote,
                workers: staffTomorrowAm.workers,
                shift: "morning",
              })}
            />
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold">Donation quality & resale readiness</h2>
          <QualityRiskCard
            resaleReadyPct={quality.resaleReadyPct}
            inspectionPct={quality.inspectionPct}
            topRisks={risks}
          />
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold">Demand signals donors see</h2>
          <p className="max-w-3xl text-sm text-muted-foreground">
            Updates here flow directly to the donor guidance screen — no deploy required in this
            prototype. Swap the store for an API later without changing the UI.
          </p>
          <div className="grid gap-4 lg:grid-cols-3">
            <DemandListEditor
              title="High need"
              description="Surfaces as green “High Need” cards for donors."
              items={demand.highNeed}
              onChange={setHighNeed}
            />
            <DemandListEditor
              title="Low need"
              description="Surfaces as amber “Low Need” cards — still accepted if excellent."
              items={demand.lowNeed}
              onChange={setLowNeed}
            />
            <DemandListEditor
              title="Not accepted"
              description="Shown as red “Not Accepted” to stop costly diversions."
              items={demand.notAccepted}
              onChange={setNotAccepted}
            />
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold">Daily operations snapshot</h2>
          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="border-border/80 shadow-sm">
              <CardHeader>
                <CardTitle className="text-base font-semibold">Expected busiest arrival windows</CardTitle>
              </CardHeader>
              <CardContent>
                <BusyWindowsChart data={busy} />
                <p className="mt-3 text-xs text-muted-foreground">
                  Curve blends typical Saturday traffic with today&apos;s pre-logged arrival times.
                </p>
              </CardContent>
            </Card>
            <Card className="border-border/80 shadow-sm">
              <CardHeader>
                <CardTitle className="text-base font-semibold">Signals & recommendations</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div>
                  <p className="font-medium">Incoming category spotlight</p>
                  <p className="mt-1 text-muted-foreground">
                    Largest planned lane right now: <span className="font-semibold text-foreground">{topCategoryLabel}</span>.
                  </p>
                </div>
                <Separator />
                <div>
                  <p className="font-medium">Quality trend (rolling pre-logs)</p>
                  <p className="mt-1 text-muted-foreground">
                    {quality.resaleReadyPct >= 65
                      ? "Self-check signals are trending resale-ready — keep messaging donors on the win."
                      : "Quality answers show more mixed loads — consider an extra inspection lane."}
                  </p>
                </div>
                <Separator />
                <div>
                  <p className="font-medium">Playbook nudges</p>
                  <ul className="mt-2 space-y-2 text-muted-foreground">
                    {recommendations.map((line) => (
                      <li key={line} className="flex gap-2">
                        <span className="mt-1 size-1.5 shrink-0 rounded-full bg-primary" />
                        {line}
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      </div>
    </div>
  );
}
