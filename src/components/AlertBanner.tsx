"use client";

import { AlertTriangle, Bell, Info } from "lucide-react";

import { cn } from "@/lib/utils";
import { statusPalette } from "@/theme";
import { AlertSeverity } from "@/types/domain";

const map = {
  critical: { palette: statusPalette.red, icon: AlertTriangle },
  warning: { palette: statusPalette.yellow, icon: Bell },
  info: { palette: statusPalette.blue, icon: Info },
} as const;

export const AlertBanner = ({
  severity,
  title,
  description,
  onClick,
}: {
  severity: AlertSeverity;
  title: string;
  description: string;
  onClick?: () => void;
}) => {
  const config = map[severity];
  const Icon = config.icon;

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-start gap-3 rounded-2xl border px-4 py-3 text-left transition hover:opacity-90",
        config.palette.bg,
        config.palette.border,
      )}
    >
      <Icon className={cn("mt-0.5 h-5 w-5 shrink-0", config.palette.text)} />
      <div className="space-y-1">
        <p className={cn("text-sm font-semibold", config.palette.text)}>{title}</p>
        <p className={cn("text-sm leading-6", config.palette.text)}>{description}</p>
      </div>
    </button>
  );
};
