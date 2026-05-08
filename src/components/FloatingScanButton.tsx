import Link from "next/link";
import { ScanLine } from "lucide-react";

export const FloatingScanButton = () => (
  <Link
    href="/scan"
    className="fixed bottom-24 right-4 z-40 inline-flex items-center gap-2 rounded-full bg-brand-secondary px-5 py-3 text-sm font-bold text-white shadow-soft transition hover:bg-brand-primary sm:right-6"
  >
    <ScanLine className="h-4 w-4" />
    Scan item
  </Link>
);
