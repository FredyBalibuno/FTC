"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/", label: "Home", match: (p: string) => p === "/" },
  { href: "/donate/plan", label: "Donor", match: (p: string) => p.startsWith("/donate") },
  { href: "/admin", label: "Staff", match: (p: string) => p.startsWith("/admin") },
] as const;

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex min-h-[4.75rem] max-w-6xl items-center justify-between gap-3 px-4 py-2 sm:min-h-[5.35rem] sm:gap-5 sm:px-6 sm:py-2.5 md:min-h-24 md:gap-6">
        <Link
          href="/"
          className="relative flex h-14 w-[min(100vw-8rem,18.5rem)] shrink-0 items-center sm:h-16 sm:w-[22rem] md:h-[5.25rem] md:w-[27rem] lg:h-24 lg:w-[32rem]"
        >
          <Image
            src="/gooddroplogo.png"
            alt="GoodDrop"
            fill
            className="object-contain object-left"
            sizes="(max-width: 640px) 296px, (max-width: 1024px) 352px, 512px"
            priority
          />
        </Link>
        <nav className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {nav.map((item) => {
            const active = item.match(pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "inline-flex min-h-14 items-center justify-center px-3 text-sm font-semibold tracking-tight transition-colors sm:min-h-16 sm:px-4 sm:text-base md:min-h-[5.25rem] md:px-5 md:text-lg",
                  active
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
