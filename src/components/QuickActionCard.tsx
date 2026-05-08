"use client";

import { ReactNode } from "react";

export const QuickActionCard = ({
  label,
  helper,
  icon,
  onClick,
}: {
  label: string;
  helper: string;
  icon: ReactNode;
  onClick?: () => void;
}) => (
  <button
    type="button"
    onClick={onClick}
    className="min-w-[calc(50%-0.5rem)] flex-1 rounded-card border border-brand-border bg-white p-4 text-left shadow-soft transition hover:-translate-y-0.5"
  >
    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-tint text-brand-secondary">
      {icon}
    </div>
    <h3 className="mt-3 text-base font-semibold text-brand-text">{label}</h3>
    <p className="mt-1 text-sm leading-6 text-brand-muted">{helper}</p>
  </button>
);
