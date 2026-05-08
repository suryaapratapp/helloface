"use client";

import { Download, Filter } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { BarChartCard } from "@/components/charts/BarChartCard";
import { DonutChartCard } from "@/components/charts/DonutChartCard";
import { LineChartCard } from "@/components/charts/LineChartCard";
import { StackedBarCard } from "@/components/charts/StackedBarCard";
import { HFButton } from "@/components/HFButton";
import { HFCard } from "@/components/HFCard";
import { KpiTile } from "@/components/KpiTile";
import { ReportTableCard } from "@/components/ReportTableCard";
import { ScreenShell } from "@/components/ScreenShell";
import { SegmentedControl } from "@/components/SegmentedControl";
import { FACILITIES, PRODUCT_CATALOG } from "@/constants/app";
import { useAssetStore } from "@/store/useAssetStore";
import { useSessionStore } from "@/store/useSessionStore";

export default function ReportsPage() {
  const router = useRouter();
  const { reports } = useAssetStore();
  const user = useSessionStore((state) => state.user);
  const [view, setView] = useState<"operational" | "client" | "investor">("operational");
  const [dateRange, setDateRange] = useState("30d");
  const [productFilter, setProductFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [locationFilter, setLocationFilter] = useState("all");

  if (user?.role !== "admin") {
    return (
      <ScreenShell title="Reports" subtitle="Reports are available to Admin users only.">
        <HFCard title="Access restricted" subtitle="Use the dashboard and alerts to manage operational work on this device.">
          <HFButton label="Back to dashboard" onClick={() => router.replace("/dashboard")} className="max-w-xs" />
        </HFCard>
      </ScreenShell>
    );
  }

  const current = reports[view];

  return (
    <ScreenShell title="Reports" subtitle="Useful reporting views for operational teams, clients, and investors.">
      <HFCard title="Report controls" subtitle="Filter and export placeholders for future connected reporting">
        <div className="space-y-4">
          <SegmentedControl
            options={[
              { label: "Operations", value: "operational" },
              { label: "Client", value: "client" },
              { label: "Investor", value: "investor" },
            ]}
            value={view}
            onChange={(value) => setView(value as typeof view)}
          />
          <div className="grid gap-3 lg:grid-cols-4">
            <SegmentedControl
              options={[
                { label: "7d", value: "7d" },
                { label: "30d", value: "30d" },
                { label: "90d", value: "90d" },
              ]}
              value={dateRange}
              onChange={setDateRange}
            />
            <SegmentedControl
              options={[
                { label: "All products", value: "all" },
                ...Object.values(PRODUCT_CATALOG).map((product) => ({
                  label: product.shortName,
                  value: product.key,
                })),
              ]}
              value={productFilter}
              onChange={setProductFilter}
            />
            <SegmentedControl
              options={[
                { label: "All status", value: "all" },
                { label: "Ready", value: "ready" },
                { label: "Review", value: "review" },
                { label: "Urgent", value: "urgent" },
              ]}
              value={statusFilter}
              onChange={setStatusFilter}
            />
            <SegmentedControl
              options={[
                { label: "All sites", value: "all" },
                ...FACILITIES.map((facility) => ({
                  label: facility.split(" ")[0],
                  value: facility,
                })),
              ]}
              value={locationFilter}
              onChange={setLocationFilter}
            />
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <HFButton label="Export report" icon={<Download className="h-4 w-4" />} className="sm:w-auto" />
            <button type="button" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-brand-border bg-white px-4 text-sm font-semibold text-brand-secondary sm:w-auto">
              <Filter className="h-4 w-4" />
              Filters are mocked in this demo
            </button>
          </div>
        </div>
      </HFCard>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {current.metrics.map((metric) => (
          <KpiTile key={metric.label} label={metric.label} value={metric.value} helper={metric.helper} tone={metric.tone} />
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        {current.charts.map((chart) => (
          chart.type === "line" ? (
            <LineChartCard key={chart.title} title={chart.title} subtitle={chart.subtitle} data={chart.data} />
          ) : chart.type === "area" ? (
            <LineChartCard key={chart.title} title={chart.title} subtitle={chart.subtitle} data={chart.data} area />
          ) : chart.type === "donut" ? (
            <DonutChartCard key={chart.title} title={chart.title} subtitle={chart.subtitle} data={chart.data} />
          ) : chart.type === "stacked" ? (
            <StackedBarCard key={chart.title} title={chart.title} subtitle={chart.subtitle} data={chart.data} />
          ) : (
            <BarChartCard
              key={chart.title}
              title={chart.title}
              subtitle={chart.subtitle}
              data={chart.data}
              colorClass={chart.colorClass}
            />
          )
        ))}
      </section>

      <div className="space-y-6">
        {current.tables.map((table) => (
          <ReportTableCard key={table.title} title={table.title} subtitle={table.subtitle} rows={table.rows} />
        ))}
      </div>
    </ScreenShell>
  );
}
