"use client";

import { ReactNode } from "react";
import { Info } from "lucide-react";

export const ActionOptionCard = ({
  title,
  helper,
  icon,
  onClick,
  onExplain,
}: {
  title: string;
  helper: string;
  icon: ReactNode;
  onClick?: () => void;
  onExplain?: () => void;
}) => (
  <div className="rounded-card border border-brand-border bg-white p-4 shadow-soft">
    <div className="flex items-start justify-between gap-3">
      <button
        type="button"
        onClick={onClick}
        className="flex flex-1 items-start gap-3 text-left"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-tint text-brand-secondary">
          {icon}
        </span>
        <span className="space-y-1">
          <span className="block text-sm font-semibold text-brand-text">{title}</span>
          <span className="block text-sm leading-5 text-brand-muted">{helper}</span>
        </span>
      </button>
      {onExplain ? (
        <button
          type="button"
          onClick={onExplain}
          className="rounded-full p-2 text-brand-soft transition hover:bg-slate-100 hover:text-brand-secondary"
          aria-label={`Explain ${title}`}
        >
          <Info className="h-4 w-4" />
        </button>
      ) : null}
    </div>
  </div>
);
