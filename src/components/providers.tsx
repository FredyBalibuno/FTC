"use client";

import { DonationStoreProvider } from "@/context/donation-store";

export function Providers({ children }: { children: React.ReactNode }) {
  return <DonationStoreProvider>{children}</DonationStoreProvider>;
}
