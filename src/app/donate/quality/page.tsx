"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Quality is now captured per item on the plan screen; keep route for old links. */
export default function QualityRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/donate/plan");
  }, [router]);

  return (
    <div className="mx-auto max-w-md space-y-4 py-12 text-center">
      <p className="text-sm text-muted-foreground">Redirecting to the combined list + quality flow…</p>
      <Link href="/donate/plan" className={cn(buttonVariants(), "no-underline")}>
        Go to plan your drop-off
      </Link>
    </div>
  );
}
