import type { ReactNode } from "react";
import { Sheet } from "@/components/ui/Sheet";
import "./made.css";

export default function DirectoryLayout({ children }: { children: ReactNode }) {
  return (
    <main id="main" className="made px-2 pt-21 pb-6 sm:px-5">
      <Sheet className="min-h-[72dvh] px-4 py-9 sm:px-8 sm:py-14">
        <div className="mx-auto max-w-5xl">{children}</div>
      </Sheet>
    </main>
  );
}
