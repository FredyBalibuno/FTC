import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ArrowRight, BarChart3, HeartHandshake, ShieldCheck } from "lucide-react";

export default function HomePage() {
  return (
    <main className="flex-1">
      <section className="relative overflow-hidden border-b border-border/60 bg-gradient-to-b from-primary/10 via-background to-background">
        <div className="pointer-events-none absolute inset-x-0 -top-24 flex justify-center">
          <div className="h-64 w-[42rem] rounded-full bg-primary/20 blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
          <p className="mb-4 inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary">
            Prototype · Circular economy ops
          </p>
          <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            GoodDrop helps donation centers receive better goods, predict volume, and guide donors in
            real time.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground text-pretty">
            Donors see what is needed before they pack the car. Staff sees planned arrivals before
            the dock gets busy. Everyone spends less time sorting things that cannot be resold.
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/donate/plan"
              className={cn(
                buttonVariants({ size: "lg" }),
                "rounded-full px-8 text-base shadow-md no-underline",
              )}
            >
              Plan your drop-off
              <ArrowRight className="ml-2 size-4" />
            </Link>
            <Link
              href="/admin"
              className={cn(
                buttonVariants({ size: "lg", variant: "outline" }),
                "rounded-full px-8 text-base no-underline",
              )}
            >
              Open staff dashboard
            </Link>
          </div>
          <dl className="mt-14 grid gap-4 sm:grid-cols-3">
            {[
              {
                title: "Better incoming quality",
                body: "Guidance plus a fast pre-drop checklist reduces broken, stained, or unsafe items before they arrive.",
                icon: ShieldCheck,
              },
              {
                title: "Smarter staffing",
                body: "Pre-logged categories and quantities become a live forecast so the floor is staffed before the rush.",
                icon: BarChart3,
              },
              {
                title: "Demand-aligned giving",
                body: "High-need and low-need lists update from the center so donors bring what moves today.",
                icon: HeartHandshake,
              },
            ].map((item) => (
              <Card
                key={item.title}
                className="border-border/80 bg-card/80 shadow-sm backdrop-blur-sm"
              >
                <CardContent className="flex gap-4 p-5">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <item.icon className="size-5" />
                  </span>
                  <div>
                    <dt className="font-semibold">{item.title}</dt>
                    <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.body}</dd>
                  </div>
                </CardContent>
              </Card>
            ))}
          </dl>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Built for the three problems donation floors feel every week
            </h2>
            <ul className="mt-6 space-y-4 text-muted-foreground">
              <li className="flex gap-3">
                <span className="mt-1 size-2 shrink-0 rounded-full bg-primary" />
                <span>
                  <strong className="text-foreground">Unsellable volume:</strong> guided lists and
                  a donor-side quality assistant set expectations before intake.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="mt-1 size-2 shrink-0 rounded-full bg-primary" />
                <span>
                  <strong className="text-foreground">Staffing guesswork:</strong> pre-logged items
                  roll into arrival curves and a recommended headcount for each shift.
                </span>
              </li>
              <li className="flex gap-3">
                <span className="mt-1 size-2 shrink-0 rounded-full bg-primary" />
                <span>
                  <strong className="text-foreground">Donor uncertainty:</strong> live need
                  signals show what helps the mission most this week — and what to leave home.
                </span>
              </li>
            </ul>
          </div>
          <Card className="border-primary/15 bg-gradient-to-br from-primary/5 to-background shadow-md">
            <CardContent className="space-y-4 p-8">
              <p className="text-sm font-semibold uppercase tracking-wide text-primary">
                Demo flow
              </p>
              <p className="text-lg font-medium leading-snug">
                Try the donor journey, then open the staff view to watch the same data become
                operational insight.
              </p>
              <ol className="list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
                <li>Start with what you&apos;re bringing — see live need signals on each line.</li>
                <li>Optional: open the full needs list anytime.</li>
                <li>Complete the per-line resale pop-ups, confirm, and watch staff metrics update.</li>
              </ol>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/donate/plan"
                  className={cn(buttonVariants(), "rounded-full no-underline")}
                >
                  Start donor flow
                </Link>
                <Link
                  href="/admin"
                  className={cn(buttonVariants({ variant: "secondary" }), "rounded-full no-underline")}
                >
                  View operations
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </main>
  );
}
