import { statusPalette } from "@/theme";
import { LifecycleTone } from "@/types/domain";

export const ProgressBar = ({
  value,
  max = 100,
  tone,
  label,
}: {
  value: number;
  max?: number;
  tone: LifecycleTone;
  label?: string;
}) => {
  const progress = Math.min(value / max, 1);
  const palette = statusPalette[tone];

  return (
    <div className="space-y-2">
      {label ? <p className="text-sm text-brand-muted">{label}</p> : null}
      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
        <div className={`${palette.dot} h-full rounded-full`} style={{ width: `${progress * 100}%` }} />
      </div>
      <p className={`text-xs font-semibold ${palette.text}`}>
        {value}/{max} uses
      </p>
    </div>
  );
};
