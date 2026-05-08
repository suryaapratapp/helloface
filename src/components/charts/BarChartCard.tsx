import { HFCard } from "@/components/HFCard";
import { ReportPoint } from "@/types/domain";

export const BarChartCard = ({
  title,
  subtitle,
  data,
  colorClass = "bg-brand-primary",
}: {
  title: string;
  subtitle: string;
  data: ReportPoint[];
  colorClass?: string;
}) => {
  const max = Math.max(...data.map((item) => item.value), 1);

  return (
    <HFCard title={title} subtitle={subtitle}>
      <div className="flex h-52 items-end gap-3">
        {data.map((point) => (
          <div key={point.label} className="flex flex-1 flex-col items-center gap-2">
            <div className="flex h-40 w-full items-end">
              <div
                className={`w-full rounded-t-2xl ${colorClass}`}
                style={{ height: `${(point.value / max) * 100}%`, minHeight: 18 }}
              />
            </div>
            <p className="text-xs font-semibold text-brand-muted">{point.label}</p>
            <p className="text-xs font-bold text-brand-text">{point.value}</p>
          </div>
        ))}
      </div>
    </HFCard>
  );
};
