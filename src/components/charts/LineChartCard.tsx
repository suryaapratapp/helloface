import { HFCard } from "@/components/HFCard";
import { ReportPoint } from "@/types/domain";

export const LineChartCard = ({
  title,
  subtitle,
  data,
  area = false,
}: {
  title: string;
  subtitle: string;
  data: ReportPoint[];
  area?: boolean;
}) => {
  const max = Math.max(...data.map((item) => item.value), 1);
  const points = data.map((point, index) => {
    const x = data.length === 1 ? 0 : (index / (data.length - 1)) * 100;
    const y = 100 - (point.value / max) * 100;
    return `${x},${y}`;
  });

  const areaPath = `M0,100 L${points.join(" L ")} L100,100 Z`;

  return (
    <HFCard title={title} subtitle={subtitle}>
      <div className="space-y-4">
        <div className="h-48 rounded-card bg-slate-50 p-3">
          <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible">
            {area ? <path d={areaPath} fill="rgba(77,183,211,0.18)" /> : null}
            <polyline
              fill="none"
              stroke="#1E5B7A"
              strokeWidth="3"
              strokeLinejoin="round"
              strokeLinecap="round"
              points={points.join(" ")}
            />
            {points.map((point, index) => {
              const [cx, cy] = point.split(",");
              return <circle key={`${cx}-${cy}-${index}`} cx={cx} cy={cy} r="3" fill="#4DB7D3" />;
            })}
          </svg>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {data.map((point) => (
            <div key={point.label} className="rounded-2xl bg-slate-50 px-2 py-3 text-center">
              <p className="text-xs font-semibold text-brand-muted">{point.label}</p>
              <p className="mt-1 text-sm font-bold text-brand-text">{point.value}</p>
            </div>
          ))}
        </div>
      </div>
    </HFCard>
  );
};
