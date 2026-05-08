import { ReactNode } from "react";

export const EmptyState = ({
  title,
  description,
  icon,
}: {
  title: string;
  description: string;
  icon?: ReactNode;
}) => (
  <div className="flex flex-col items-center gap-4 rounded-card border border-brand-border bg-white px-6 py-8 text-center shadow-soft">
    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-tint text-brand-secondary">
      {icon ?? <span className="text-xl font-bold">HF</span>}
    </div>
    <div className="space-y-2">
      <h3 className="text-lg font-semibold text-brand-text">{title}</h3>
      <p className="text-sm leading-6 text-brand-muted">{description}</p>
    </div>
  </div>
);
