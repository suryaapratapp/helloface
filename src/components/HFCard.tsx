import { ReactNode } from "react";

import { cn } from "@/lib/utils";

export const HFCard = ({
  title,
  subtitle,
  right,
  className,
  children,
}: {
  title?: string;
  subtitle?: string;
  right?: ReactNode;
  className?: string;
  children: ReactNode;
}) => (
  <section
    className={cn(
      "rounded-card border border-brand-border bg-white p-4 shadow-soft sm:p-5",
      className,
    )}
  >
    {(title || subtitle || right) && (
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="space-y-1">
          {title ? <h2 className="text-base font-semibold text-brand-text sm:text-lg">{title}</h2> : null}
          {subtitle ? <p className="text-sm leading-6 text-brand-muted">{subtitle}</p> : null}
        </div>
        {right ? <div className="shrink-0">{right}</div> : null}
      </div>
    )}
    {children}
  </section>
);
