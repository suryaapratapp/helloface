import { HFCard } from "@/components/HFCard";
import { ReportTableRow } from "@/types/domain";

export const ReportTableCard = ({
  title,
  subtitle,
  rows,
}: {
  title: string;
  subtitle: string;
  rows: ReportTableRow[];
}) => (
  <HFCard title={title} subtitle={subtitle}>
    <div className="space-y-3">
      {rows.map((row) => (
        <div key={`${row.label}-${row.value}`} className="rounded-2xl border border-slate-100 bg-slate-50 p-3 text-sm">
          <div className="grid gap-3 sm:grid-cols-[1.5fr_1fr_1fr_auto] sm:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-brand-soft sm:hidden">Report line</p>
              <p className="font-semibold text-brand-text">{row.label}</p>
              {row.product ? <p className="text-brand-muted">{row.product}</p> : null}
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-brand-soft sm:hidden">Location</p>
              <p className="text-brand-muted">{row.location ?? "All locations"}</p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-brand-soft sm:hidden">Value</p>
              <p className="font-semibold text-brand-text">{row.value}</p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-brand-soft sm:hidden">Status</p>
              <p className="text-brand-secondary">{row.status ?? ""}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  </HFCard>
);
