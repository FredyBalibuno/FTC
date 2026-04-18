import { DonorStepper } from "@/components/dropiq/donor-stepper";

export default function DonateLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex-1 bg-gradient-to-b from-muted/40 to-background">
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <DonorStepper />
        {children}
      </div>
    </div>
  );
}
