import Image from "next/image";

import { cn } from "@/lib/utils";

export const BrandMark = ({ compact = false }: { compact?: boolean }) => (
  <div className="flex items-center gap-3">
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border border-white/70 bg-white shadow-glass",
        compact ? "h-11 w-11" : "h-14 w-14",
      )}
    >
      <Image
        src="/logo.jpg"
        alt="HelloFace logo"
        fill
        sizes={compact ? "44px" : "56px"}
        className="object-cover"
        priority={!compact}
      />
    </div>
    <div className="space-y-0.5">
      <p className={cn("font-bold tracking-tight text-brand-text", compact ? "text-lg" : "text-2xl")}>
        HelloFace
      </p>
      <p className="text-sm text-brand-muted">Reusable product traceability</p>
    </div>
  </div>
);
