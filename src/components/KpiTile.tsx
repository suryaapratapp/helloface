import { statusPalette } from "@/theme";
import { LifecycleTone } from "@/types/domain";

export const KpiTile = ({
  label,
  value,
  helper,
  tone,
}: {
  label: string;
  value: string;
  helper: string;
  tone: LifecycleTone;
}) => {
  const palette = statusPalette[tone];

  return (
    <div className="min-w-[calc(50%-0.5rem)] flex-1 rounded-card border border-brand-border bg-white p-4">
      <p className="text-sm text-brand-muted">{label}</p>
      <p className={`mt-2 text-3xl font-bold tracking-tight ${palette.text}`}>{value}</p>
      <p className="mt-1 text-sm text-brand-muted">{helper}</p>
    </div>
  );
};
