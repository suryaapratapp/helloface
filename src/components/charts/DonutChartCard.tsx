import { HFCard } from "@/components/HFCard";
import { ReportPoint } from "@/types/domain";

const palette = ["#4DB7D3", "#1E5B7A", "#F3C969", "#D95A58", "#5FB37A"];

export const DonutChartCard = ({
  title,
  subtitle,
  data,
}: {
  title: string;
  subtitle: string;
  data: ReportPoint[];
}) => {
  const total = Math.max(data.reduce((sum, point) => sum + point.value, 0), 1);
  let progress = 0;
  const gradient = data
    .map((point, index) => {
      const start = progress;
      const end = progress + (point.value / total) * 100;
      progress = end;
      return `${palette[index % palette.length]} ${start}% ${end}%`;
    })
    .join(", ");

  return (
    <HFCard title={title} subtitle={subtitle}>
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
        <div className="mx-auto flex h-40 w-40 items-center justify-center rounded-full" style={{ background: `conic-gradient(${gradient})` }}>
          <div className="flex h-24 w-24 flex-col items-center justify-center rounded-full bg-white text-center">
            <p className="text-xs font-semibold text-brand-muted">Total</p>
            <p className="text-xl font-bold text-brand-text">{total}</p>
          </div>
        </div>
        <div className="space-y-3">
          {data.map((point, index) => (
            <div key={point.label} className="flex items-center gap-3">
              <span className="h-3 w-3 rounded-full" style={{ backgroundColor: palette[index % palette.length] }} />
              <p className="text-sm font-semibold text-brand-text">{point.label}</p>
              <p className="ml-auto text-sm text-brand-muted">{point.value}</p>
            </div>
          ))}
        </div>
      </div>
    </HFCard>
  );
};
