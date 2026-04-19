"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { useDonationStore } from "@/context/donation-store";
import { INTAKE_CATEGORIES } from "@/lib/intake-flow/categories";
import { GOODWILL_GW_LOCATIONS, getGwLocationLabel } from "@/lib/intake-flow/gw-locations";
import { PROHIBITED_QUESTIONS } from "@/lib/intake-flow/prohibited-questions";
import { buildSubmissionFromIntake } from "@/lib/intake-flow/submission-from-intake";
import type { ConditionNote, HardBlock, IntakeCategoryId } from "@/lib/intake-flow/types";
import { IntakeBigChoice } from "@/components/intake/intake-big-choice";
import { AccessoriesModule } from "@/components/intake/modules/accessories-module";
import { ArtModule } from "@/components/intake/modules/art-module";
import { BooksMediaModule } from "@/components/intake/modules/books-media-module";
import { ClothingModule } from "@/components/intake/modules/clothing-module";
import { ComputersModule } from "@/components/intake/modules/computers-module";
import { ElectronicsModule } from "@/components/intake/modules/electronics-module";
import { FurnitureModule } from "@/components/intake/modules/furniture-module";
import { HousewaresModule } from "@/components/intake/modules/housewares-module";
import { LinensModule } from "@/components/intake/modules/linens-module";
import { SportsModule } from "@/components/intake/modules/sports-module";
import { ToysModule } from "@/components/intake/modules/toys-module";
import { VehiclesModule } from "@/components/intake/modules/vehicles-module";
import type { CategoryModulePayload } from "@/components/intake/modules/types";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { ChevronLeft } from "lucide-react";

const TIME_WINDOWS = [
  { id: "morning", label: "Morning (9–11)", time: "10:00" },
  { id: "midday", label: "Midday (11–1)", time: "12:00" },
  { id: "afternoon", label: "Afternoon (1–4)", time: "14:30" },
  { id: "late", label: "Late afternoon (4–6)", time: "17:00" },
] as const;

type WizardSection = 0 | 1 | 2 | 3 | 4 | 5;

function sortSelected(selected: IntakeCategoryId[]): IntakeCategoryId[] {
  const order = INTAKE_CATEGORIES.map((c) => c.id);
  return order.filter((id) => selected.includes(id));
}

export function IntakeWizard() {
  const router = useRouter();
  const { addSubmission, setDraft } = useDonationStore();

  const [section, setSection] = useState<WizardSection>(0);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [gwLocationId, setGwLocationId] = useState("");
  const [dropoffDate, setDropoffDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [dropoffWindow, setDropoffWindow] = useState<(typeof TIME_WINDOWS)[number]["id"] | "">("");

  const [selected, setSelected] = useState<IntakeCategoryId[]>([]);
  const [catIndex, setCatIndex] = useState(0);
  const [recycling, setRecycling] = useState<ConditionNote[]>([]);
  const [blocks, setBlocks] = useState<HardBlock[]>([]);
  const [prohibitedIdx, setProhibitedIdx] = useState(0);

  const [bagBand, setBagBand] = useState("");
  const [donorNotes, setDonorNotes] = useState("");

  const orderedCats = useMemo(() => sortSelected(selected), [selected]);
  const currentCat = orderedCats[catIndex] ?? null;
  const locationLabel = gwLocationId ? getGwLocationLabel(gwLocationId) : "";
  const arrivalTime =
    TIME_WINDOWS.find((w) => w.id === dropoffWindow)?.time ?? "14:00";

  const section0Valid =
    Boolean(fullName.trim() && email.includes("@")) && gwLocationId && dropoffDate && dropoffWindow;

  const toggleCategory = useCallback((id: IntakeCategoryId) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }, []);

  const mergeModulePayload = useCallback((p: CategoryModulePayload) => {
    setRecycling((r) => [...r, ...p.recycling]);
    setBlocks((b) => [...b, ...p.blocks]);
  }, []);

  const advanceCategory = useCallback(
    (p: CategoryModulePayload) => {
      mergeModulePayload(p);
      setCatIndex((i) => {
        const next = i + 1;
        if (next >= orderedCats.length) {
          setSection(3);
          return orderedCats.length;
        }
        return next;
      });
    },
    [mergeModulePayload, orderedCats.length],
  );

  // Replace handleModuleComplete with advanceCategory everywhere
  // Remove duplicate handleModuleComplete - I'll use advanceCategory only

  const onProhibitedPick = useCallback(
    (yes: boolean) => {
      const q = PROHIBITED_QUESTIONS[prohibitedIdx];
      if (yes) {
        setBlocks((b) => [
          ...b,
          {
            id: `prohibited-${q.id}`,
            message: q.blockMessage,
            alternatives: q.alternatives,
          },
        ]);
      }
      if (prohibitedIdx >= PROHIBITED_QUESTIONS.length - 1) {
        setSection(4);
      } else {
        setProhibitedIdx((i) => i + 1);
      }
    },
    [prohibitedIdx],
  );

  const handleSubmit = useCallback(() => {
    if (!section0Valid || !bagBand) return;
    const submission = buildSubmissionFromIntake({
      selectedCategories: orderedCats,
      dropoffDate,
      arrivalTime,
      locationId: gwLocationId,
      locationLabel,
      condition: "Goodwill of Greater Washington — donation profile",
      recycling,
      blocks,
      donorNotes: donorNotes.trim(),
      bagBand,
    });
    const contactBits = [
      fullName.trim() ? `Donor: ${fullName.trim()}` : null,
      email.trim() ? `Email: ${email.trim()}` : null,
      phone.trim() ? `Phone: ${phone.trim()}` : null,
    ].filter(Boolean);
    if (contactBits.length) {
      submission.condition = `${contactBits.join(" · ")} · ${submission.condition}`;
    }
    addSubmission(submission);
    setDraft({
      items: submission.items,
      dropoffDate,
      arrivalTime,
      locationId: gwLocationId,
      condition: submission.condition,
    });
    router.push("/donate/confirm");
  }, [
    section0Valid,
    bagBand,
    orderedCats,
    dropoffDate,
    arrivalTime,
    gwLocationId,
    locationLabel,
    recycling,
    blocks,
    donorNotes,
    addSubmission,
    setDraft,
    router,
  ]);

  const retailCategories = orderedCats;

  const recyclingList = recycling;
  const blockList = blocks;

  return (
    <div className="mx-auto max-w-3xl space-y-8 pb-16">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Goodwill of Greater Washington · GoodDrop demo
          </p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Plan your drop-off</h1>
          <p className="text-muted-foreground">
            Donation profile — pick categories with clear symbols first, then answer a few screening
            questions for each.
          </p>
        </div>
        <Link
          href="/donate/guidance"
          className={cn(
            buttonVariants({ variant: "ghost", size: "sm" }),
            "inline-flex shrink-0 items-center gap-1 rounded-full",
          )}
        >
          <ChevronLeft className="size-4" />
          Needs list
        </Link>
      </div>

      <Card className="border-border/80 shadow-sm">
        <CardHeader className="border-b border-border/60 bg-muted/20">
          <CardTitle className="text-base font-semibold">
            {section === 0 && "Section 0 — Donor identification"}
            {section === 1 && "Section 1 — What are you bringing?"}
            {section === 2 && currentCat && `Section 2 — ${INTAKE_CATEGORIES.find((c) => c.id === currentCat)?.label ?? ""}`}
            {section === 3 && "Section 3 — Prohibited items"}
            {section === 4 && "Section 4 — How to pack (routing)"}
            {section === 5 && "Section 5 — Almost done"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6 p-6">
          {section === 0 ? (
            <div className="space-y-8">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="nm">Q0.2 Full name</Label>
                  <Input
                    id="nm"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="h-11 rounded-xl"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="em">Q0.3 Email address (we&apos;ll send your donation profile)</Label>
                  <Input
                    id="em"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-11 rounded-xl"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ph">Q0.4 Phone number (optional — day-of contact)</Label>
                  <Input
                    id="ph"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="h-11 rounded-xl"
                  />
                </div>
              </div>

              <div className="space-y-4 border-t border-border/60 pt-6">
                <div className="space-y-2">
                  <Label>Q0.5 Which Goodwill location are you planning to drop off at?</Label>
                  <Select value={gwLocationId} onValueChange={(v) => v && setGwLocationId(v)}>
                    <SelectTrigger className="h-12 rounded-xl">
                      <SelectValue placeholder="Choose a GW location" />
                    </SelectTrigger>
                    <SelectContent>
                      {GOODWILL_GW_LOCATIONS.map((loc) => (
                        <SelectItem key={loc.id} value={loc.id}>
                          {loc.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="dt">Q0.6 Planned drop-off date</Label>
                    <Input
                      id="dt"
                      type="date"
                      value={dropoffDate}
                      onChange={(e) => setDropoffDate(e.target.value)}
                      className="h-11 rounded-xl"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Q0.6 Time window</Label>
                    <Select
                      value={dropoffWindow}
                      onValueChange={(v) => v && setDropoffWindow(v as (typeof TIME_WINDOWS)[number]["id"])}
                    >
                      <SelectTrigger className="h-12 rounded-xl">
                        <SelectValue placeholder="Pick a window" />
                      </SelectTrigger>
                      <SelectContent>
                        {TIME_WINDOWS.map((w) => (
                          <SelectItem key={w.id} value={w.id}>
                            {w.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button className="rounded-full" disabled={!section0Valid} onClick={() => setSection(1)}>
                  Continue to categories
                </Button>
              </div>
            </div>
          ) : null}

          {section === 1 ? (
            <div className="space-y-6">
              <p className="text-sm font-medium text-foreground">
                Q1.1 Which categories best describe what you&apos;re planning to donate?{" "}
                <span className="text-muted-foreground">Select all that apply.</span>
              </p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                {INTAKE_CATEGORIES.map((c) => {
                  const on = selected.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => toggleCategory(c.id)}
                      className={cn(
                        "flex aspect-square flex-col items-center justify-center gap-2 rounded-2xl border-2 p-3 text-center transition-all",
                        on
                          ? "border-primary bg-primary/10 shadow-md ring-1 ring-primary/20"
                          : "border-border/80 bg-card hover:border-primary/30 hover:shadow-sm",
                      )}
                    >
                      <span className="text-4xl leading-none sm:text-5xl" aria-hidden>
                        {c.emoji}
                      </span>
                      <span className="text-xs font-semibold leading-snug sm:text-sm">{c.label}</span>
                    </button>
                  );
                })}
              </div>
              <Button
                className="rounded-full"
                disabled={selected.length === 0}
                onClick={() => {
                  setCatIndex(0);
                  setSection(2);
                }}
              >
                Continue ({selected.length} selected)
              </Button>
            </div>
          ) : null}

          {section === 2 && currentCat ? (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Category {catIndex + 1} of {orderedCats.length}
              </p>
              {currentCat === "clothing" ? <ClothingModule onComplete={advanceCategory} /> : null}
              {currentCat === "accessories" ? <AccessoriesModule onComplete={advanceCategory} /> : null}
              {currentCat === "linens" ? <LinensModule onComplete={advanceCategory} /> : null}
              {currentCat === "housewares" ? <HousewaresModule onComplete={advanceCategory} /> : null}
              {currentCat === "electronics" ? <ElectronicsModule onComplete={advanceCategory} /> : null}
              {currentCat === "art" ? <ArtModule onComplete={advanceCategory} /> : null}
              {currentCat === "furniture" ? <FurnitureModule onComplete={advanceCategory} /> : null}
              {currentCat === "books_media" ? <BooksMediaModule onComplete={advanceCategory} /> : null}
              {currentCat === "computers" ? <ComputersModule onComplete={advanceCategory} /> : null}
              {currentCat === "sports" ? <SportsModule onComplete={advanceCategory} /> : null}
              {currentCat === "toys" ? <ToysModule onComplete={advanceCategory} /> : null}
              {currentCat === "vehicles" ? <VehiclesModule onComplete={advanceCategory} /> : null}
            </div>
          ) : null}

          {section === 3 ? (
            <div className="space-y-4">
              <p className="text-sm font-medium text-foreground">
                Before we finalize your profile, please confirm you are not bringing any of the following
                items. These cannot be accepted for safety, legal, or environmental reasons.
              </p>
              <IntakeBigChoice
                question={PROHIBITED_QUESTIONS[prohibitedIdx]?.prompt ?? ""}
                hint={`Question ${prohibitedIdx + 1} of ${PROHIBITED_QUESTIONS.length}`}
                yesEmoji="⚠️"
                noEmoji="✅"
                yesLabel="Yes — I’m bringing some"
                noLabel="No — not bringing these"
                onPick={onProhibitedPick}
              />
            </div>
          ) : null}

          {section === 4 ? (
            <div className="space-y-6">
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>
                  <strong className="text-foreground">Retail pipeline:</strong> good condition, meets acceptance
                  criteria — bag by category; label each bag with the category name.
                </p>
                <p>
                  <strong className="text-foreground">Recycling / salvage:</strong> damaged, stained, or worn but
                  still has material value — separate bags/boxes labeled{" "}
                  <strong className="text-foreground">RECYCLING</strong>; do not mix with retail-ready items.
                </p>
                <p>
                  <strong className="text-foreground">Cannot accept / do not bring:</strong> hard prohibited
                  categories, wet/mildewed/moldy items, safety failures — leave at home; alternatives appear below
                  where applicable.
                </p>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                <Card className="border-emerald-500/25 bg-emerald-500/5">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-semibold text-emerald-900 dark:text-emerald-50">
                      Retail pipeline
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-muted-foreground">
                    <ul className="list-disc space-y-1 pl-4">
                      {retailCategories.map((id) => (
                        <li key={id}>{INTAKE_CATEGORIES.find((c) => c.id === id)?.label}</li>
                      ))}
                      {retailCategories.length === 0 ? <li>See recycling / blocks for adjustments</li> : null}
                    </ul>
                    <p className="mt-3 text-xs">Bag by category; label each bag with the category name.</p>
                  </CardContent>
                </Card>
                <Card className="border-amber-500/25 bg-amber-500/5">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-semibold text-amber-950 dark:text-amber-50">
                      Recycling / salvage
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-muted-foreground">
                    {recyclingList.length ? (
                      <ul className="list-disc space-y-1 pl-4">
                        {recyclingList.map((r) => (
                          <li key={r.id}>{r.message}</li>
                        ))}
                      </ul>
                    ) : (
                      <p>No recycling tags from your answers.</p>
                    )}
                    <p className="mt-3 text-xs">Separate bags/boxes labeled RECYCLING — do not mix with retail.</p>
                  </CardContent>
                </Card>
                <Card className="border-rose-500/25 bg-rose-500/5">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-semibold text-rose-900 dark:text-rose-50">
                      Do not bring
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-muted-foreground">
                    {blockList.length ? (
                      <ul className="list-disc space-y-1 pl-4">
                        {blockList.map((b) => (
                          <li key={b.id}>
                            {b.message}
                            {b.alternatives ? (
                              <span className="block text-xs text-foreground/80">{b.alternatives}</span>
                            ) : null}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p>No hard blocks from your answers.</p>
                    )}
                  </CardContent>
                </Card>
              </div>
              <Button className="rounded-full" onClick={() => setSection(5)}>
                Continue
              </Button>
            </div>
          ) : null}

          {section === 5 ? (
            <div className="space-y-6">
              <div className="space-y-2">
                <Label>S1. Roughly how many bags or boxes are you bringing in total?</Label>
                <Select value={bagBand} onValueChange={(v) => v && setBagBand(v)}>
                  <SelectTrigger className="h-12 rounded-xl">
                    <SelectValue placeholder="Select volume" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1 bag">1 bag</SelectItem>
                    <SelectItem value="2–3 bags">2 – 3 bags</SelectItem>
                    <SelectItem value="4–5 bags">4 – 5 bags</SelectItem>
                    <SelectItem value="6–10 bags">6 – 10 bags</SelectItem>
                    <SelectItem value="More than 10">More than 10</SelectItem>
                    <SelectItem value="Truckload">Truckload</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">S2. Anything else we should know before you arrive? (optional)</Label>
                <Input
                  id="notes"
                  value={donorNotes}
                  onChange={(e) => setDonorNotes(e.target.value)}
                  placeholder="e.g., large bookshelf needs two people"
                  className="h-11 rounded-xl"
                />
              </div>
              <Button className="h-12 rounded-full px-8 text-base font-semibold" disabled={!bagBand} onClick={handleSubmit}>
                Submit donation profile
              </Button>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
