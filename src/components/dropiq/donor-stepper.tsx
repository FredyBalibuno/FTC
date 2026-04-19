"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

const steps = [
  { href: "/donate/plan", label: "Donation profile" },
  { href: "/donate/confirm", label: "Confirm" },
] as const;

export function DonorStepper() {
  const pathname = usePathname();
  const onFullNeedsList = pathname === "/donate/guidance";

  const idx = onFullNeedsList
    ? null
    : Math.max(
        0,
        steps.findIndex((s) => pathname === s.href || pathname.startsWith(`${s.href}/`)),
      );

  return (
    <div className="mb-8">
      {onFullNeedsList ? (
        <p className="mb-3 text-sm font-medium text-muted-foreground">
          Optional reference ·{" "}
          <Link href="/donate/plan" className="text-primary underline-offset-4 hover:underline">
            Back to plan your drop-off
          </Link>
        </p>
      ) : null}
      <ol className="flex flex-wrap items-center gap-2 text-sm">
        {steps.map((step, i) => {
          const done = idx !== null && i < idx;
          const current = idx !== null && i === idx;
          return (
            <li key={step.href} className="flex items-center gap-2">
              <Link
                href={step.href}
                className={cn(
                  "flex items-center gap-2 rounded-full border px-3 py-1.5 font-medium transition-colors",
                  current &&
                    "border-primary/40 bg-primary/10 text-primary shadow-sm ring-1 ring-primary/15",
                  done && "border-emerald-500/30 bg-emerald-500/10 text-emerald-900 dark:text-emerald-50",
                  !current && !done && "border-border/80 text-muted-foreground hover:bg-muted/80",
                )}
              >
                <span
                  className={cn(
                    "flex size-6 items-center justify-center rounded-full text-xs font-semibold",
                    current && "bg-primary text-primary-foreground",
                    done && "bg-emerald-600 text-white",
                    !current && !done && "bg-muted text-muted-foreground",
                  )}
                >
                  {done ? <Check className="size-3.5" /> : i + 1}
                </span>
                {step.label}
              </Link>
              {i < steps.length - 1 ? (
                <span className="hidden text-muted-foreground sm:inline" aria-hidden>
                  /
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>
      <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
        Build your donation profile: categories first with clear symbols, then a few screening questions
        so the dock knows what to expect.
      </p>
    </div>
  );
}
