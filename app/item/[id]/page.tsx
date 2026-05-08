"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { CalendarDays, Filter } from "lucide-react";

import { ActionOptionCard } from "@/components/ActionOptionCard";
import { AlertBanner } from "@/components/AlertBanner";
import { BottomSheet } from "@/components/BottomSheet";
import { FormField } from "@/components/FormField";
import { HFButton } from "@/components/HFButton";
import { HFCard } from "@/components/HFCard";
import { InfoNote } from "@/components/InfoNote";
import { LifecycleTimeline } from "@/components/LifecycleTimeline";
import { ProductImage } from "@/components/ProductImage";
import { ProgressBar } from "@/components/ProgressBar";
import { ScreenShell } from "@/components/ScreenShell";
import { AssetStatusChip, StatusChip } from "@/components/StatusChip";
import { HELLOFACE_COPY, PRODUCT_CATALOG } from "@/constants/app";
import { demoUsers } from "@/mocks/users";
import { useAssetStore } from "@/store/useAssetStore";
import { useSessionStore } from "@/store/useSessionStore";
import { AssetStatus } from "@/types/domain";
import { formatDate, toDateInputValue, toIsoDateStart } from "@/utils/date";
import {
  getAssetLifecycleLabel,
  getAssetOperationalLabel,
  getAssetOperationalTone,
  getNextSuggestedAction,
  getP3FilterServiceLabel,
  getSafeToUseMeta,
  isP3Product,
} from "@/utils/status";

const actions = [
  { status: "returned", label: "Mark as returned", helper: "Item has come back from use" },
  { status: "washed", label: "Mark washed / cleaned", helper: "Decontamination completed" },
  { status: "inspected", label: "Start inspection", helper: "Begin safety checks" },
  { status: "quarantined", label: "Quarantine", helper: "Hold item for review" },
  { status: "in_storage", label: "Release from quarantine", helper: "Return approved item to use" },
  { status: "end_of_life", label: "Mark end of life", helper: "Remove item permanently" },
] as const;

const DetailPair = ({ label, value }: { label: string; value?: string }) => (
  <div className="rounded-2xl bg-slate-50 p-3">
    <p className="text-xs font-bold uppercase tracking-wide text-brand-soft">{label}</p>
    <p className="mt-1 text-sm text-brand-text">{value ?? "Not available"}</p>
  </div>
);

export default function ItemDetailPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const params = useParams<{ id: string }>();
  const assets = useAssetStore((state) => state.assets);
  const alerts = useAssetStore((state) => state.alerts);
  const replaceFilter = useAssetStore((state) => state.replaceFilter);
  const user = useSessionStore((state) => state.user);
  const [actionHelp, setActionHelp] = useState<{ title: string; copy: string } | null>(null);
  const [filterSheetVisible, setFilterSheetVisible] = useState(false);
  const [replacementDate, setReplacementDate] = useState("");
  const [replacementNote, setReplacementNote] = useState("");
  const [replacementActor, setReplacementActor] = useState("");

  const asset = assets.find((entry) => entry.id === params.id);
  const relatedAlerts = alerts.filter((alert) => alert.assetId === params.id);
  const suggestion = asset ? getNextSuggestedAction(asset) : null;
  const tone = asset ? getAssetOperationalTone(asset) : "blue";
  const safeToUse = asset ? getSafeToUseMeta(asset) : null;

  const detailWarnings = useMemo(() => {
    if (!asset) return [];
    return [...(asset.alerts ?? [])];
  }, [asset]);

  useEffect(() => {
    if (!asset || !isP3Product(asset)) return;
    setReplacementDate(toDateInputValue(asset.filterLastReplacedDate || new Date().toISOString()));
    setReplacementActor(user?.name ?? demoUsers[0].name);
  }, [asset, user?.name]);

  useEffect(() => {
    if (!asset || !isP3Product(asset)) return;
    if (searchParams.get("sheet") === "filter") {
      setFilterSheetVisible(true);
    }
  }, [asset, searchParams]);

  if (!asset) {
    return (
      <ScreenShell title="Item not found" subtitle="This asset is not available in the current mock dataset.">
        <HFButton label="Back to assets" onClick={() => router.replace("/assets")} className="max-w-xs" />
      </ScreenShell>
    );
  }

  const product = PRODUCT_CATALOG[asset.productKey];

  const handleWorkflow = (status: AssetStatus) => {
    if (status === "inspected") {
      router.push(`/inspection?assetId=${asset.id}`);
      return;
    }
    router.push(`/workflow/${status}?assetId=${asset.id}`);
  };

  return (
    <ScreenShell title={asset.id} subtitle={`${asset.productName} operational detail`}>
      <HFCard>
        <div className="flex flex-col gap-4 sm:flex-row">
          <ProductImage productKey={asset.productKey} alt={asset.productName} size={96} />
          <div className="flex-1 space-y-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand-muted">{product.shortName}</p>
              <h2 className="text-2xl font-bold tracking-tight text-brand-text">{asset.productName}</h2>
              <p className="mt-1 text-sm leading-6 text-brand-muted">{product.description}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <AssetStatusChip status={asset.status} />
              {safeToUse ? <StatusChip tone={safeToUse.tone} label={safeToUse.label} /> : null}
              <StatusChip tone={tone} label={getAssetLifecycleLabel(asset)} />
              <StatusChip tone="blue" label={getAssetOperationalLabel(asset)} />
            </div>
          </div>
        </div>
        {!isP3Product(asset) ? (
          <div className="mt-4">
            <ProgressBar value={asset.washes} max={asset.washLimit ?? 75} tone={tone} label="Wash lifecycle progress" />
          </div>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <DetailPair label="Last replaced" value={asset.filterLastReplacedDate ? formatDate(asset.filterLastReplacedDate) : "Not set"} />
            <DetailPair label="Next due" value={asset.filterReplacementDueDate ? formatDate(asset.filterReplacementDueDate) : "Not set"} />
            <DetailPair label="Replacement status" value={getP3FilterServiceLabel(asset)} />
          </div>
        )}
      </HFCard>

      {relatedAlerts.length ? (
        <HFCard title="Alerts on this item" subtitle="Issues and follow-up signals linked to this asset">
          <div className="space-y-3">
            {relatedAlerts.map((alert) => (
              <AlertBanner key={alert.id} severity={alert.severity} title={alert.title} description={alert.description} />
            ))}
          </div>
        </HFCard>
      ) : null}

      <HFCard title="Action panel" subtitle="Choose the next step without leaving this page.">
        <div className="space-y-3">
          {suggestion ? (
            <ActionOptionCard
              title={suggestion.label}
              helper={suggestion.helperLabel}
              icon={<StatusChip tone={tone} label="Next" />}
              onClick={() => handleWorkflow(suggestion.status)}
              onExplain={() => setActionHelp({ title: suggestion.label, copy: suggestion.description })}
            />
          ) : null}
          <div className="grid gap-3 lg:grid-cols-2">
            {isP3Product(asset) ? (
              <ActionOptionCard
                title="Replace filter"
                helper="Record a completed filter change"
                icon={<Filter className="h-5 w-5" />}
                onClick={() => setFilterSheetVisible(true)}
                onExplain={() =>
                  setActionHelp({
                    title: "Replace filter",
                    copy: "Record the replacement date, note, and colleague who completed the filter change.",
                  })
                }
              />
            ) : null}
            {actions.map((action) => (
              <ActionOptionCard
                key={action.status}
                title={action.label}
                helper={action.helper}
                icon={<span className="text-sm font-bold">{action.label.slice(0, 1)}</span>}
                onClick={() => handleWorkflow(action.status)}
                onExplain={() => setActionHelp({ title: action.label, copy: action.helper })}
              />
            ))}
            <ActionOptionCard
              title="Report issue"
              helper="Log damage or concern"
              icon={<span className="text-sm font-bold">!</span>}
              onClick={() => router.push(`/report-issue?itemId=${asset.id}`)}
              onExplain={() => setActionHelp({ title: "Report issue", copy: "Use this if the item is damaged, faulty, unclear, or raises a concern." })}
            />
            <ActionOptionCard
              title="Open public QR page"
              helper="View product info page"
              icon={<span className="text-sm font-bold">QR</span>}
              onClick={() => router.push(`/public/${asset.id}`)}
              onExplain={() => setActionHelp({ title: "Public QR page", copy: "This opens the public-safe product information and issue reporting view." })}
            />
          </div>
        </div>
      </HFCard>

      <HFCard title="Item details" subtitle="Product-specific lifecycle and service information">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <DetailPair label="Unique ID" value={asset.id} />
          <DetailPair label="Batch number" value={asset.batchNumber} />
          <DetailPair label="Location" value={asset.location} />
          <DetailPair label="Facility" value={asset.facility} />
          <DetailPair label="Last updated" value={formatDate(asset.lastUpdated)} />
          <DetailPair label="Last inspection" value={formatDate(asset.lastInspectionDate)} />
          {!isP3Product(asset) ? (
            <>
              <DetailPair label="Wash count" value={`${asset.washes}/${asset.washLimit ?? 75}`} />
              <DetailPair label="Lifecycle status" value={getAssetLifecycleLabel(asset)} />
            </>
          ) : (
            <>
              <DetailPair label="Filter last replaced" value={asset.filterLastReplacedDate ? formatDate(asset.filterLastReplacedDate) : "Not set"} />
              <DetailPair label="Next filter due" value={asset.filterReplacementDueDate ? formatDate(asset.filterReplacementDueDate) : "Not set"} />
              <DetailPair label="Service status" value={getP3FilterServiceLabel(asset)} />
            </>
          )}
        </div>
      </HFCard>

      {detailWarnings.length ? (
        <HFCard title="Operational notes" subtitle="What staff should notice immediately">
          <div className="flex flex-wrap gap-2">
            {detailWarnings.map((warning) => (
              <span key={warning} className="rounded-full bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-700">
                {warning}
              </span>
            ))}
          </div>
        </HFCard>
      ) : null}

      <HFCard title="Lifecycle history" subtitle="Clean audit trail of recent events">
        <LifecycleTimeline events={asset.history} />
      </HFCard>

      <InfoNote text={HELLOFACE_COPY.quarantineNote} />

      <BottomSheet
        visible={!!actionHelp}
        title={actionHelp?.title ?? "Action help"}
        subtitle={actionHelp?.copy ?? ""}
        onClose={() => setActionHelp(null)}
      >
        <div className="space-y-4">
          <InfoNote text={actionHelp?.copy ?? ""} />
          <button
            type="button"
            onClick={() => setActionHelp(null)}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-2xl bg-brand-primary px-4 text-sm font-bold text-white"
          >
            Close
          </button>
        </div>
      </BottomSheet>

      <BottomSheet
        visible={filterSheetVisible}
        title="Replace filter"
        subtitle="Record the new P3 Connect filter date and update service readiness."
        onClose={() => setFilterSheetVisible(false)}
        footer={
          <div className="grid gap-3 sm:grid-cols-2">
            <HFButton label="Cancel" variant="secondary" onClick={() => setFilterSheetVisible(false)} />
            <HFButton
              label="Save filter replacement"
              onClick={() => {
                if (!replacementDate) return;
                replaceFilter({
                  assetId: asset.id,
                  replacedAt: toIsoDateStart(replacementDate),
                  actor: replacementActor || user?.name || "Demo user",
                  note: replacementNote || "Filter replacement recorded from the item detail page.",
                });
                setFilterSheetVisible(false);
              }}
              disabled={!replacementDate}
            />
          </div>
        }
      >
        {isP3Product(asset) ? (
          <div className="space-y-5">
            <div className="rounded-card bg-slate-50 p-4">
              <div className="flex items-start gap-4">
                <ProductImage productKey={asset.productKey} alt={asset.productName} size={72} />
                <div className="space-y-2">
                  <p className="text-base font-semibold text-brand-text">{asset.productName}</p>
                  <p className="text-sm font-semibold text-brand-secondary">{asset.id}</p>
                  <div className="flex flex-wrap gap-2">
                    <StatusChip tone={tone} label={getAssetLifecycleLabel(asset)} />
                    <StatusChip tone="blue" label={getP3FilterServiceLabel(asset)} />
                  </div>
                </div>
              </div>
            </div>

            <HFCard title="Quick choice" subtitle="Use the fastest option during a busy shift.">
              <HFButton
                label="Replaced today"
                icon={<CalendarDays className="h-4 w-4" />}
                onClick={() => setReplacementDate(toDateInputValue(new Date().toISOString()))}
              />
            </HFCard>

            <HFCard title="Replacement details" subtitle="Keep this short so the update stays quick on mobile.">
              <div className="space-y-4">
                <FormField
                  label="Replacement date"
                  value={replacementDate}
                  onChange={setReplacementDate}
                  type="date"
                  icon={<CalendarDays className="h-4 w-4" />}
                />
                <div className="space-y-2">
                  <p className="text-sm font-semibold text-brand-text">Replaced by</p>
                  <div className="grid grid-cols-2 gap-2">
                    {demoUsers.map((entry) => (
                      <button
                        key={entry.id}
                        type="button"
                        onClick={() => setReplacementActor(entry.name)}
                        className={`min-h-12 rounded-2xl border px-3 py-2 text-left text-sm font-semibold ${
                          replacementActor === entry.name
                            ? "border-brand-secondary bg-brand-tint text-brand-secondary"
                            : "border-brand-border bg-white text-brand-text"
                        }`}
                      >
                        <span className="block">{entry.name}</span>
                        <span className="block text-xs font-medium text-brand-muted">{entry.role}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <FormField
                  label="Short note"
                  value={replacementNote}
                  onChange={setReplacementNote}
                  placeholder="Optional note for service traceability"
                  multiline
                  helper="The next due date will be set automatically to 30 days after the replacement date."
                />
              </div>
            </HFCard>
          </div>
        ) : null}
      </BottomSheet>
    </ScreenShell>
  );
}
