"use client";

import { ReactNode } from "react";

import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "danger";

const styles: Record<Variant, string> = {
  primary: "bg-brand-primary text-white hover:bg-brand-secondary",
  secondary: "border border-brand-secondary bg-white text-brand-secondary hover:bg-brand-tint",
  ghost: "bg-brand-tint text-brand-secondary hover:bg-sky-100",
  danger: "bg-brand-danger text-white hover:bg-rose-700",
};

export const HFButton = ({
  label,
  onClick,
  icon,
  variant = "primary",
  disabled = false,
  className,
  type = "button",
}: {
  label: string;
  onClick?: () => void;
  icon?: ReactNode;
  variant?: Variant;
  disabled?: boolean;
  className?: string;
  type?: "button" | "submit";
}) => (
  <button
    type={type}
    onClick={onClick}
    disabled={disabled}
    className={cn(
      "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl px-4 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-50",
      styles[variant],
      className,
    )}
  >
    {icon}
    <span>{label}</span>
  </button>
);
