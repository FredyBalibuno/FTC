"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDonationStore } from "@/context/donation-store";
import { getItemDemandFeedback } from "@/lib/demand-feedback";
import { getPartnerCenterLabel } from "@/lib/mock-data";
import { buildSubmissionFromDraft } from "@/lib/submission-from-draft";
import type { LineItemQualityState, PlannedLineItem } from "@/lib/types";
import { PartnerDonationCenterField } from "@/components/dropiq/partner-donation-center-field";
import { DonationSummaryCard } from "@/components/dropiq/donation-summary-card";
import { ItemDemandInline } from "@/components/dropiq/item-demand-inline";
import { ItemQualityDialog } from "@/components/dropiq/item-quality-dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Trash2, Plus, Wand2, ChevronDown, ClipboardCheck } from "lucide-react";

const QUICK_CATEGORIES = ["Shirts", "Shoes", "Jackets", "Misc"] as const;

export default function PlanDonationPage() {
  const router = useRouter();
  const { draft, setDraft, addSubmission, demand } = useDonationStore();
  const [qualityDialogRowId, setQualityDialogRowId] = useState<string | null>(null);
  const autoPrompted = useRef(new Set<string>());

  const locationLabel = useMemo(
    () => getPartnerCenterLabel(draft.locationId),
    [draft.locationId],
  );

  const qualityRow = useMemo(
    () => (qualityDialogRowId ? draft.items.find((r) => r.id === qualityDialogRowId) : null),
    [draft.items, qualityDialogRowId],
  );

  const canContinue =
    draft.items.length > 0 &&
    draft.items.every((i) => i.category.trim() && i.quantity > 0 && i.lineQuality);

  function addRow(preset?: string) {
    const id = typeof crypto !== "undefined" ? crypto.randomUUID() : String(Date.now());
    const row: PlannedLineItem = {
      id,
      category: preset === "Misc" ? "Miscellaneous" : (preset ?? ""),
      quantity: preset ? 1 : 1,
      unit:
        preset === "Shoes"
          ? "pairs"
          : preset && preset !== "Misc"
            ? "pieces"
            : "pieces",
    };
    setDraft({ items: [...draft.items, row] });
    queueMicrotask(() => setQualityDialogRowId(id));
  }

  function updateRow(id: string, patch: Partial<PlannedLineItem>) {
    setDraft({
      items: draft.items.map((r) => {
        if (r.id !== id) return r;
        const next: PlannedLineItem = { ...r, ...patch };
        if (Object.prototype.hasOwnProperty.call(patch, "category") && patch.category !== r.category) {
          delete next.lineQuality;
          autoPrompted.current.delete(id);
        }
        return next;
      }),
    });
  }

  function removeRow(id: string) {
    autoPrompted.current.delete(id);
    if (qualityDialogRowId === id) setQualityDialogRowId(null);
    setDraft({ items: draft.items.filter((r) => r.id !== id) });
  }

  function fillDemo() {
    autoPrompted.current.clear();
    const rows: PlannedLineItem[] = [
      { category: "Shirts", quantity: 10, unit: "pieces" },
      { category: "Jackets", quantity: 3, unit: "pieces" },
      { category: "Shoes", quantity: 4, unit: "pairs" },
      { category: "Misc", quantity: 6, unit: "pieces" },
    ].map((r) => ({
      id: crypto.randomUUID(),
      ...r,
    }));
    setDraft({ items: rows });
    queueMicrotask(() => setQualityDialogRowId(rows[0]?.id ?? null));
  }

  const openQualityDialog = useCallback((id: string) => {
    setQualityDialogRowId(id);
  }, []);

  useEffect(() => {
    if (qualityDialogRowId !== null) return;
    const pending = draft.items.find(
      (r) =>
        r.category.trim() &&
        r.quantity >= 1 &&
        !r.lineQuality &&
        !autoPrompted.current.has(r.id),
    );
    if (!pending) return;
    autoPrompted.current.add(pending.id);
    const t = window.setTimeout(() => setQualityDialogRowId(pending.id), 550);
    return () => window.clearTimeout(t);
  }, [draft.items, qualityDialogRowId]);

  function handleConfirmDropoff() {
    if (!canContinue) return;
    const submission = buildSubmissionFromDraft({
      items: draft.items,
      dropoffDate: draft.dropoffDate,
      arrivalTime: draft.arrivalTime,
      locationId: draft.locationId,
      locationLabel,
      condition: draft.condition,
    });
    addSubmission(submission);
    setDraft({
      items: [],
      dropoffDate: draft.dropoffDate,
      arrivalTime: draft.arrivalTime,
      locationId: draft.locationId,
      condition: draft.condition,
    });
    autoPrompted.current.clear();
    setQualityDialogRowId(null);
    router.push("/donate/confirm");
  }

  function tierBadge(tier: LineItemQualityState["tier"]) {
    if (tier === "good")
      return (
        <Badge className="rounded-full border-transparent bg-emerald-600/15 text-emerald-900 dark:bg-emerald-500/20 dark:text-emerald-50">
          Resale-ready
        </Badge>
      );
    if (tier === "mixed")
      return (
        <Badge className="rounded-full border-transparent bg-amber-500/15 text-amber-950 dark:bg-amber-400/15 dark:text-amber-50">
          May need inspection
        </Badge>
      );
    return (
      <Badge className="rounded-full border-transparent bg-rose-600/15 text-rose-900 dark:bg-rose-500/20 dark:text-rose-50">
        Likely diverted
      </Badge>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_300px] lg:items-start">
      <ItemQualityDialog
        open={qualityDialogRowId !== null}
        onOpenChange={(o) => {
          if (!o) setQualityDialogRowId(null);
        }}
        category={qualityRow?.category ?? ""}
        initial={qualityRow?.lineQuality ?? null}
        onSave={(result) => {
          if (!qualityDialogRowId) return;
          updateRow(qualityDialogRowId, { lineQuality: result });
          setQualityDialogRowId(null);
        }}
      />

      <div className="space-y-8">
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Plan your drop-off</h1>
          <p className="text-lg text-muted-foreground">What are you planning to donate?</p>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Add each line, then answer a short resale checklist in the pop-up — same standards most
            centers train staff on. Change a category and we&apos;ll ask again so nothing is
            mismatched.
          </p>
        </div>

        <Card className="border-border/80 shadow-md ring-1 ring-border/40">
          <CardHeader className="flex flex-col gap-3 border-b border-border/60 bg-muted/20 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="text-lg font-semibold">Your list + quality</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                Need signals update as you type; quality opens automatically once a line is ready.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" size="sm" className="rounded-full" onClick={fillDemo}>
                <Wand2 className="mr-1.5 size-3.5" />
                Demo fill
              </Button>
              <Button type="button" size="sm" className="rounded-full" onClick={() => addRow()}>
                <Plus className="mr-1.5 size-3.5" />
                Add item
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 pt-6">
            <div className="flex flex-wrap gap-2">
              {QUICK_CATEGORIES.map((p) => (
                <Button
                  key={p}
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="rounded-full font-medium"
                  onClick={() => addRow(p)}
                >
                  + {p}
                </Button>
              ))}
            </div>

            {draft.items.length === 0 ? (
              <p className="rounded-xl border border-dashed border-primary/25 bg-primary/5 p-8 text-center text-sm text-muted-foreground">
                Use <strong className="text-foreground">+ Shirts</strong>,{" "}
                <strong className="text-foreground">+ Shoes</strong>, or{" "}
                <strong className="text-foreground">Add item</strong> to start — a quick quality pop-up
                follows each new line.
              </p>
            ) : (
              <ul className="space-y-5">
                {draft.items.map((row, index) => {
                  const fb = getItemDemandFeedback(row.category, demand);
                  const validLine = row.category.trim() && row.quantity >= 1;
                  return (
                    <li
                      key={row.id}
                      className="rounded-2xl border border-border/80 bg-card p-4 shadow-sm"
                    >
                      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_100px_auto] sm:items-end">
                        <div className="space-y-1.5">
                          <Label
                            htmlFor={`c-${row.id}`}
                            className="text-xs uppercase tracking-wide text-muted-foreground"
                          >
                            Item {index + 1}
                          </Label>
                          <Input
                            id={`c-${row.id}`}
                            value={row.category}
                            onChange={(e) => updateRow(row.id, { category: e.target.value })}
                            placeholder="Category (e.g., Winter boots)"
                            className="text-base font-medium"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label htmlFor={`q-${row.id}`} className="text-xs text-muted-foreground">
                            Qty
                          </Label>
                          <Input
                            id={`q-${row.id}`}
                            inputMode="numeric"
                            type="number"
                            min={1}
                            value={row.quantity}
                            onChange={(e) =>
                              updateRow(row.id, {
                                quantity: Math.max(1, Number(e.target.value) || 1),
                              })
                            }
                          />
                        </div>
                        <div className="flex justify-end sm:pb-0.5">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="text-muted-foreground hover:text-destructive"
                            onClick={() => removeRow(row.id)}
                            aria-label="Remove item"
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      </div>

                      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex flex-wrap items-center gap-2">
                          {row.lineQuality ? (
                            tierBadge(row.lineQuality.tier)
                          ) : validLine ? (
                            <Badge variant="outline" className="rounded-full font-medium">
                              Condition needed
                            </Badge>
                          ) : (
                            <Badge variant="secondary" className="rounded-full text-muted-foreground">
                              Add category & qty
                            </Badge>
                          )}
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            className="rounded-full"
                            disabled={!validLine}
                            onClick={() => openQualityDialog(row.id)}
                          >
                            <ClipboardCheck className="mr-1.5 size-3.5" />
                            {row.lineQuality ? "Edit resale check" : "Describe resale condition"}
                          </Button>
                        </div>
                      </div>

                      <div className="mt-3">
                        <ItemDemandInline
                          signal={fb.signal}
                          headline={fb.headline}
                          body={fb.body}
                          categoryLabel={row.category.trim()}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>

        <details className="group rounded-2xl border border-border/80 bg-card/40 shadow-sm">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-4 py-3 text-sm font-medium [&::-webkit-details-marker]:hidden">
            <span>Arrival details (optional)</span>
            <ChevronDown className="size-4 text-muted-foreground transition group-open:rotate-180" />
          </summary>
          <div className="border-t border-border/60 px-4 pb-4 pt-2">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="date">Planned drop-off date</Label>
                <Input
                  id="date"
                  type="date"
                  value={draft.dropoffDate}
                  onChange={(e) => setDraft({ dropoffDate: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="time">Estimated arrival time</Label>
                <Input
                  id="time"
                  type="time"
                  value={draft.arrivalTime}
                  onChange={(e) => setDraft({ arrivalTime: e.target.value })}
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <PartnerDonationCenterField
                  value={draft.locationId}
                  onValueChange={(id) => setDraft({ locationId: id })}
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="condition">Overall condition</Label>
                <Select
                  value={draft.condition}
                  onValueChange={(v) => {
                    if (v) setDraft({ condition: v });
                  }}
                >
                  <SelectTrigger id="condition" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Excellent — like new">Excellent — like new</SelectItem>
                    <SelectItem value="Good — lightly used">Good — lightly used</SelectItem>
                    <SelectItem value="Fair — visible wear but functional">
                      Fair — visible wear but functional
                    </SelectItem>
                    <SelectItem value="Mixed bag — some items need attention">
                      Mixed bag — some items need attention
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </details>

        <div className="flex flex-col items-stretch gap-4 border-t border-border/60 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-2">
            <Button
              size="lg"
              className="h-12 rounded-full px-10 text-base font-semibold shadow-md"
              disabled={!canContinue}
              onClick={handleConfirmDropoff}
            >
              Confirm drop-off
            </Button>
            <Link
              href="/donate/guidance"
              className="text-center text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline sm:text-left"
            >
              See full needs list
            </Link>
          </div>
          <p className="max-w-xs text-xs text-muted-foreground sm:text-right">
            Every line needs its resale check before you confirm — then you&apos;ll jump straight to
            your thank-you summary.
          </p>
        </div>
      </div>

      <aside className="lg:sticky lg:top-24">
        <DonationSummaryCard
          items={draft.items}
          dropoffDate={draft.dropoffDate}
          arrivalTime={draft.arrivalTime}
          locationLabel={locationLabel}
          condition={draft.condition}
        />
      </aside>
    </div>
  );
}
