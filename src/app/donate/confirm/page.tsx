"use client";

import Link from "next/link";
import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useDonationStore } from "@/context/donation-store";
import { DonationSummaryCard } from "@/components/dropiq/donation-summary-card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PartyPopper } from "lucide-react";

export default function DonationConfirmPage() {
  const router = useRouter();
  const { submissions, lastSubmissionId } = useDonationStore();

  const submission = useMemo(
    () => submissions.find((s) => s.id === lastSubmissionId) ?? submissions[0] ?? null,
    [submissions, lastSubmissionId],
  );

  useEffect(() => {
    if (!submission) {
      router.replace("/donate/plan");
    }
  }, [submission, router]);

  if (!submission) {
    return null;
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-3">
          <Badge variant="secondary" className="w-fit rounded-full font-semibold">
            Drop-off logged
          </Badge>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Thank you — your advance notice matters.
          </h1>
          <p className="max-w-2xl text-muted-foreground">
            Your pre-log helps the dock schedule enough hands, stage high-need categories, and spend
            more time serving shoppers instead of triaging surprises.
          </p>
        </div>
        <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-800 dark:text-emerald-100">
          <PartyPopper className="size-7" aria-hidden />
        </span>
      </div>

      <DonationSummaryCard
        items={submission.items}
        dropoffDate={submission.dropoffDate}
        arrivalTime={submission.arrivalTime}
        locationLabel={submission.locationLabel}
        condition={submission.condition}
      />

      <Card className="border-primary/15 bg-gradient-to-br from-primary/5 to-background shadow-sm">
        <CardContent className="space-y-3 p-6">
          <p className="text-sm font-semibold text-primary">How this helps operations</p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Staff now sees your categories in the incoming pipeline, can align sorting labor with
            expected volume, and can message donors when certain aisles are full. That means more
            resale revenue stays in the community.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Badge variant="outline" className="rounded-full border-dashed text-xs font-medium">
              Impact points +40 reserved for a future rewards pilot
            </Badge>
            <span className="text-xs text-muted-foreground">No account required in this demo.</span>
          </div>
        </CardContent>
      </Card>

      <div className="rounded-xl border border-border/80 bg-muted/30 p-4 text-sm">
        <p className="font-medium text-foreground">Assistant summary</p>
        <p className="mt-1 text-muted-foreground">{submission.qualityMessage}</p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <Link
          href="/"
          className={cn(buttonVariants({ variant: "outline" }), "rounded-full no-underline")}
        >
          Back to home
        </Link>
        <Link href="/admin" className={cn(buttonVariants(), "rounded-full no-underline")}>
          See how staff views this
        </Link>
        <Link
          href="/donate/plan"
          className={cn(buttonVariants({ variant: "secondary" }), "rounded-full no-underline")}
        >
          Plan another donation
        </Link>
      </div>
    </div>
  );
}
