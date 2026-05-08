"use client";

import { Bell, ChartColumnBig, Search, ShieldCheck, SlidersHorizontal, SprayCan, Undo2 } from "lucide-react";
import { useRouter } from "next/navigation";

import { AlertBanner } from "@/components/AlertBanner";
import { BottomSheet } from "@/components/BottomSheet";
import { HFCard } from "@/components/HFCard";
import { InfoNote } from "@/components/InfoNote";
import { KpiTile } from "@/components/KpiTile";
import { ProductImage } from "@/components/ProductImage";
import { QuickActionCard } from "@/components/QuickActionCard";
import { ScreenShell } from "@/components/ScreenShell";
import { StatusChip } from "@/components/StatusChip";
import { HELLOFACE_COPY } from "@/constants/app";
import { useAssetStore } from "@/store/useAssetStore";
import { useSessionStore } from "@/store/useSessionStore";
import { buildDashboardMetrics, buildTrafficSummary, getContinueLastTask, getOperationalCounts, getRoleAlerts, getTodaysPriorities } from "@/utils/metrics";
import { timeAgo } from "@/utils/date";
import { getAssetOperationalLabel, getSafeToUseMeta } from "@/utils/status";

const quickActionsByRole = {
  admin: [
    { label: "Search item", helper: "Find by ID, batch, or product", icon: Search, href: "/assets" },
    { label: "Start inspection", helper: "Build an inspection batch", icon: SlidersHorizontal, href: "/batch/inspection" },
    { label: "Mark washed / cleaned", helper: "Confirm decontamination in batch", icon: SprayCan, href: "/batch/washed" },
    { label: "Mark as returned", helper: "Confirm items have come back from use", icon: Undo2, href: "/batch/returned" },
    { label: "Mark in use", helper: "Allocate approved items in batch", icon: ShieldCheck, href: "/batch/in_use" },
    { label: "View quarantine queue", helper: "Review held items", icon: ShieldCheck, href: "/quarantine" },
    { label: "View alerts", helper: "See urgent service issues", icon: Bell, href: "/alerts" },
    { label: "Open reports", helper: "Operational, client, investor", icon: ChartColumnBig, href: "/reports" },
  ],
  supervisor: [
    { label: "Search item", helper: "Find by ID, batch, or product", icon: Search, href: "/assets" },
    { label: "Start inspection", helper: "Build an inspection batch", icon: SlidersHorizontal, href: "/batch/inspection" },
    { label: "Mark washed / cleaned", helper: "Confirm decontamination in batch", icon: SprayCan, href: "/batch/washed" },
    { label: "Mark as returned", helper: "Confirm items have come back from use", icon: Undo2, href: "/batch/returned" },
    { label: "Mark in use", helper: "Allocate approved items in batch", icon: ShieldCheck, href: "/batch/in_use" },
    { label: "View quarantine queue", helper: "Review exceptions first", icon: ShieldCheck, href: "/quarantine" },
    { label: "View alerts", helper: "See urgent service issues", icon: Bell, href: "/alerts" },
  ],
  operational: [
    { label: "Search item", helper: "Find by ID, batch, or product", icon: Search, href: "/assets" },
    { label: "Start inspection", helper: "Build an inspection batch", icon: SlidersHorizontal, href: "/batch/inspection" },
    { label: "Mark washed / cleaned", helper: "Confirm decontamination in batch", icon: SprayCan, href: "/batch/washed" },
    { label: "Mark as returned", helper: "Confirm items have come back from use", icon: Undo2, href: "/batch/returned" },
    { label: "Mark in use", helper: "Allocate approved items in batch", icon: ShieldCheck, href: "/batch/in_use" },
    { label: "View quarantine queue", helper: "See items held for review", icon: ShieldCheck, href: "/quarantine" },
    { label: "View alerts", helper: "See what needs attention", icon: Bell, href: "/alerts" },
  ],
  laundry: [
    { label: "Search item", helper: "Find by ID, batch, or product", icon: Search, href: "/assets" },
    { label: "Start inspection", helper: "Build an inspection batch", icon: SlidersHorizontal, href: "/batch/inspection" },
    { label: "Mark washed / cleaned", helper: "Confirm decontamination in batch", icon: SprayCan, href: "/batch/washed" },
    { label: "Mark as returned", helper: "Confirm items have come back from use", icon: Undo2, href: "/batch/returned" },
    { label: "Mark in use", helper: "Allocate approved items in batch", icon: ShieldCheck, href: "/batch/in_use" },
    { label: "View quarantine queue", helper: "Review held items", icon: ShieldCheck, href: "/quarantine" },
    { label: "View alerts", helper: "See urgent service issues", icon: Bell, href: "/alerts" },
  ],
};

export default function DashboardPage() {
  const router = useRouter();
  const { assets, activities, alerts, reports, bootstrapping } = useAssetStore();
  const { user, isOffline, syncPending, hasSeenOnboarding, completeOnboarding } = useSessionStore();
  const metrics = buildDashboardMetrics(assets);
  const traffic = buildTrafficSummary(assets);
  const operational = getOperationalCounts(assets);
  const roleAlerts = getRoleAlerts(alerts, user?.role).slice(0, 4);
  const todaysPriorities = getTodaysPriorities(assets, alerts);
  const continueLastTask = getContinueLastTask(assets);
  const recentScans = useAssetStore((state) => state.recentScans);
  const recentBatches = useAssetStore((state) => state.recentBatches);

  return (
    <ScreenShell
      title={`Hello ${user?.name.split(" ")[0] ?? ""}`}
      subtitle="Track, review and update items quickly for this shift."
    >
      <BottomSheet
        visible={!hasSeenOnboarding}
        title="First-time scan tip"
        subtitle="Use Scan for the fastest action flow. Each action has a one-line explanation so teams can move confidently without extra reading."
        onClose={completeOnboarding}
      >
        <div className="space-y-4">
          <InfoNote text="Vision Surgical Mask tracks wash lifecycle to 75 washes. P3 Connect tracks filter replacement due every 30 days." />
          <button type="button" onClick={completeOnboarding} className="inline-flex min-h-12 w-full items-center justify-center rounded-2xl bg-brand-primary px-4 text-sm font-bold text-white">
            Continue
          </button>
        </div>
      </BottomSheet>

      {isOffline ? (
        <AlertBanner
          severity="warning"
          title="Offline mode active"
          description={`${syncPending} changes are queued and will sync when connectivity returns.`}
        />
      ) : null}

      <HFCard title="Quick actions" subtitle="The most common operational tasks are placed first for faster handling.">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {user &&
            quickActionsByRole[user.role].map((action) => {
              const Icon = action.icon;
              return (
                <QuickActionCard
                  key={action.label}
                  label={action.label}
                  helper={action.helper}
                  icon={<Icon className="h-5 w-5" />}
                  onClick={() => router.push(action.href)}
                />
              );
            })}
        </div>
      </HFCard>

      <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <HFCard title="Today's priorities" subtitle="What should be cleared first this shift">
          <div className="grid gap-3 sm:grid-cols-2">
            {todaysPriorities.map((priority) => (
              <div key={priority.label} className="rounded-card border border-brand-border bg-slate-50 p-4">
                <StatusChip tone={priority.tone} label={priority.label} />
                <p className="mt-3 text-lg font-bold text-brand-text">{priority.value}</p>
              </div>
            ))}
          </div>
        </HFCard>

        <div className="grid gap-6">
          <HFCard title="Continue last task" subtitle="Return to the most likely unfinished task">
            {continueLastTask ? (
              <button
                type="button"
                onClick={() => router.push(`/item/${continueLastTask.id}`)}
                className="flex w-full items-center gap-4 rounded-card border border-brand-border bg-slate-50 p-4 text-left"
              >
                <ProductImage productKey={continueLastTask.productKey} alt={continueLastTask.productName} size={64} />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-brand-text">{continueLastTask.id}</p>
                  <p className="text-sm text-brand-muted">{continueLastTask.productName}</p>
                  <div className="flex flex-wrap gap-2">
                    <StatusChip tone={getSafeToUseMeta(continueLastTask).tone} label={getSafeToUseMeta(continueLastTask).label} />
                    <StatusChip tone="blue" label={getAssetOperationalLabel(continueLastTask)} />
                  </div>
                </div>
              </button>
            ) : (
              <InfoNote text="No paused workflow is standing out right now. Teams can start with scanning or today's priorities." />
            )}
          </HFCard>

          <HFCard title="Last scanned items" subtitle="Fast shortcuts back into repeat tasks">
            {recentScans.length ? (
              <div className="grid gap-3">
                {recentScans.slice(0, 3).map((asset) => (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() => router.push(`/item/${asset.id}`)}
                    className="flex w-full items-center gap-3 rounded-2xl border border-brand-border px-4 py-3 text-left"
                  >
                    <ProductImage productKey={asset.productKey} alt={asset.productName} size={48} />
                    <div>
                      <p className="text-sm font-semibold text-brand-text">{asset.id}</p>
                      <p className="text-sm text-brand-muted">{asset.location}</p>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <InfoNote text="Once items are scanned, they appear here so staff can continue quickly without searching again." />
            )}
          </HFCard>

          <HFCard title="Recent batches" subtitle="Reopen a recent batch during the shift or in the demo">
            {recentBatches.length ? (
              <div className="grid gap-3">
                {recentBatches.slice(0, 2).map((batch) => (
                  <button
                    key={batch.id}
                    type="button"
                    onClick={() => router.push(`/batch/${batch.action}?reopen=${batch.id}`)}
                    className="flex w-full items-start justify-between gap-3 rounded-2xl border border-brand-border px-4 py-3 text-left"
                  >
                    <div>
                      <p className="text-sm font-semibold text-brand-text">{batch.successCount} items completed</p>
                      <p className="text-sm text-brand-muted">{timeAgo(batch.createdAt)} • {batch.actor}</p>
                    </div>
                    <StatusChip tone={batch.exceptionCount ? "yellow" : "green"} label={batch.exceptionCount ? `${batch.exceptionCount} review` : "Ready"} />
                  </button>
                ))}
              </div>
            ) : (
              <InfoNote text="Applied batches appear here so teams can reopen them quickly during demos and repeat workflows." />
            )}
          </HFCard>
        </div>
      </div>

      <HFCard title="Operational overview" subtitle="Instant visibility of what is safe, what is due, and what is blocked.">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {bootstrapping
            ? Array.from({ length: 4 }).map((_, index) => <div key={index} className="h-28 animate-pulse rounded-card bg-slate-200" />)
            : metrics.slice(0, 4).map((metric) => <KpiTile key={metric.label} {...metric} />)}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <StatusChip tone="green" label={`${traffic.green} ready`} />
          <StatusChip tone="yellow" label={`${traffic.yellow} watch`} />
          <StatusChip tone="red" label={`${traffic.red} urgent`} />
          <StatusChip tone="blue" label={`${operational.visionCount} Vision`} />
          <StatusChip tone="blue" label={`${operational.p3Count} P3 Connect`} />
        </div>
      </HFCard>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.95fr]">
        <HFCard title="Recent activity" subtitle="Short updates for the current shift">
          <div className="space-y-4">
            {activities.slice(0, 6).map((activity) => (
              <div key={activity.id} className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4 last:border-b-0">
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-brand-text">{activity.title}</p>
                  <p className="text-sm leading-6 text-brand-muted">{activity.description}</p>
                  <p className="text-xs font-semibold uppercase tracking-wide text-brand-soft">
                    {activity.actor} • {timeAgo(activity.timestamp)}
                  </p>
                </div>
                {activity.assetId ? (
                  <button
                    type="button"
                    onClick={() => router.push(`/item/${activity.assetId}`)}
                    className="text-sm font-semibold text-brand-secondary"
                  >
                    Open
                  </button>
                ) : null}
              </div>
            ))}
          </div>
        </HFCard>

        <HFCard title="Alerts" subtitle="Urgent and important issues to clear this shift">
          <div className="space-y-3">
            {roleAlerts.map((alert) => (
              <AlertBanner
                key={alert.id}
                severity={alert.severity}
                title={alert.title}
                description={alert.description}
                onClick={() => router.push("/alerts")}
              />
            ))}
          </div>
        </HFCard>
      </div>

      {user?.role === "admin" ? (
        <HFCard title="Reports snapshot" subtitle="Operational, client, and investor views are available without leaving the workflow.">
          <div className="grid gap-3 lg:grid-cols-3">
            {reports.operational.metrics.slice(0, 3).map((metric) => (
              <KpiTile key={metric.label} label={metric.label} value={metric.value} helper={metric.helper} tone={metric.tone} />
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between rounded-card bg-slate-50 p-4">
            <div>
              <p className="text-sm font-semibold text-brand-text">Monthly operational summary</p>
              <p className="text-sm leading-6 text-brand-muted">
                Client traceability and investor impact reports are ready from the same reports view.
              </p>
            </div>
            <button
              type="button"
              onClick={() => router.push("/reports")}
              className="rounded-2xl bg-brand-secondary px-4 py-3 text-sm font-bold text-white"
            >
              Open reports
            </button>
          </div>
        </HFCard>
      ) : null}

      <InfoNote text={HELLOFACE_COPY.quarantineNote} />
    </ScreenShell>
  );
}
