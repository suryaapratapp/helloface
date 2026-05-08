import { HFCard } from "@/components/HFCard";
import { ReportPoint } from "@/types/domain";

const palette = ["bg-brand-primary", "bg-brand-secondary", "bg-amber-400", "bg-rose-500", "bg-emerald-500"];

export const StackedBarCard = ({
  title,
  subtitle,
  data,
}: {
  title: string;
  subtitle: string;
  data: ReportPoint[];
}) => {
  const total = Math.max(data.reduce((sum, point) => sum + point.value, 0), 1);

  return (
    <HFCard title={title} subtitle={subtitle}>
      <div className="space-y-4">
        <div className="flex h-8 overflow-hidden rounded-full bg-slate-100">
          {data.map((point, index) => (
            <div
              key={point.label}
              className={palette[index % palette.length]}
              style={{ width: `${(point.value / total) * 100}%` }}
            />
          ))}
        </div>
        <div className="space-y-3">
          {data.map((point, index) => (
            <div key={point.label} className="flex items-center gap-3">
              <span className={`h-3 w-3 rounded-full ${palette[index % palette.length]}`} />
              <p className="text-sm font-semibold text-brand-text">{point.label}</p>
              <p className="ml-auto text-sm text-brand-muted">
                {point.value} • {Math.round((point.value / total) * 100)}%
              </p>
            </div>
          ))}
        </div>
      </div>
    </HFCard>
  );
};
