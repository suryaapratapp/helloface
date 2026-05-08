"use client";

import { KeyRound, ScanLine, Trash2, X } from "lucide-react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

import { BottomSheet } from "@/components/BottomSheet";
import { EmptyState } from "@/components/EmptyState";
import { FormField } from "@/components/FormField";
import { HFButton } from "@/components/HFButton";
import { HFCard } from "@/components/HFCard";
import { ProductImage } from "@/components/ProductImage";
import { ScreenShell } from "@/components/ScreenShell";
import { AssetStatusChip, StatusChip } from "@/components/StatusChip";
import { useAssetStore } from "@/store/useAssetStore";
import { useToastStore } from "@/store/useToastStore";
import { Asset, BatchActionKey } from "@/types/domain";
import { batchActionMeta, getBatchActionEmptyState, getBatchException } from "@/utils/batch";
import { timeAgo } from "@/utils/date";
import { getAssetOperationalLabel, getAssetOperationalTone, getSafeToUseMeta } from "@/utils/status";

const MAX_BATCH = 50;
const demoOrder = [
  "VISION-041",
  "VISION-053",
  "VISION-071",
  "P3-019",
  "P3-024",
  "P3-028",
  "VISION-022",
  "P3-011",
];

export default function BatchActionPage() {
  const router = useRouter();
  const params = useParams<{ action: BatchActionKey }>();
  const searchParams = useSearchParams();
  const { assets, recentBatches, scanAsset } = useAssetStore();
  const showToast = useToastStore((state) => state.showToast);
  const [manualCode, setManualCode] = useState("");
  const [batchIds, setBatchIds] = useState<string[]>([]);
  const [clearPrompt, setClearPrompt] = useState(false);
  const listRef = useRef<HTMLDivElement | null>(null);

  const action = params.action in batchActionMeta ? params.action : "washed";
  const actionConfig = batchActionMeta[action];

  const batchAssets = useMemo(
    () => batchIds.map((id) => assets.find((asset) => asset.id === id)).filter(Boolean) as Asset[],
    [assets, batchIds],
  );

  const eligible = useMemo(
    () => batchAssets.filter((asset) => !getBatchException(asset, action)),
    [action, batchAssets],
  );

  const exceptions = useMemo(
    () =>
      batchAssets
        .map((asset) => ({ asset, reason: getBatchException(asset, action) }))
        .filter((entry): entry is { asset: Asset; reason: string } => Boolean(entry.reason)),
    [action, batchAssets],
  );

  const recentBatch = recentBatches[0] ?? null;

  useEffect(() => {
    const reopen = searchParams.get("reopen");
    if (!reopen || batchIds.length) return;
    const targetBatch = recentBatches.find((batch) => batch.id === reopen);
    if (!targetBatch) return;
    setBatchIds(targetBatch.itemIds);
  }, [batchIds.length, recentBatches, searchParams]);

  const addAssetToBatch = async (code: string) => {
    if (!code.trim()) return;
    if (batchIds.length >= MAX_BATCH) {
      showToast({ title: "Batch limit reached", message: "A batch can contain up to 50 items.", tone: "warning" });
      return;
    }

    const asset = await scanAsset(code.trim());
    if (!asset) {
      showToast({ title: "Item not found", message: "Check the QR code or asset ID and try again.", tone: "warning" });
      return;
    }
    if (batchIds.includes(asset.id)) {
      showToast({ title: "Already in batch", message: `${asset.id} has already been added to this batch.`, tone: "info" });
      setManualCode("");
      return;
    }

    setBatchIds((current) => {
      return [...current, asset.id].slice(0, MAX_BATCH);
    });
    setManualCode("");

    requestAnimationFrame(() => {
      listRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    });
  };

  const mockScanNext = async () => {
    const nextCandidate =
      demoOrder
        .map((id) => assets.find((asset) => asset.id === id))
        .find((asset): asset is Asset => asset !== undefined && !batchIds.includes(asset.id)) ??
      assets.find((asset) => !batchIds.includes(asset.id));

    if (nextCandidate) {
      await addAssetToBatch(nextCandidate.code);
    }
  };

  const removeFromBatch = (id: string) => setBatchIds((current) => current.filter((entry) => entry !== id));

  const applyAction = () => {
    if (!eligible.length) return;
    const nextStatus = action === "inspection" ? "inspected" : action;
    const params = new URLSearchParams({
      assetIds: eligible.map((asset) => asset.id).join(","),
      batchAction: action,
    });
    if (exceptions.length) params.set("exceptionCount", String(exceptions.length));
    router.push(`/workflow/${nextStatus}?${params.toString()}`);
  };

  return (
    <ScreenShell title={actionConfig.label} subtitle={actionConfig.helper}>
      <HFCard title="Batch workflow" subtitle="Scan or enter QR codes, confirm the batch, then apply one action safely.">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-card bg-slate-50 p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-brand-soft">Batch count</p>
            <p className="mt-2 text-2xl font-bold text-brand-text">{batchIds.length} of 50</p>
          </div>
          <div className="rounded-card bg-slate-50 p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-brand-soft">Batch ready</p>
            <p className="mt-2 text-2xl font-bold text-brand-text">{eligible.length}</p>
          </div>
          <div className="rounded-card bg-slate-50 p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-brand-soft">Exceptions</p>
            <p className="mt-2 text-2xl font-bold text-brand-text">{exceptions.length}</p>
          </div>
        </div>
      </HFCard>

      <section className="rounded-[2rem] bg-gradient-to-b from-brand-secondary via-[#246b8f] to-brand-primary p-5 text-white shadow-glass">
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-sky-100">Step 1</p>
          <h2 className="text-2xl font-bold tracking-tight">Confirm the correct items before applying the batch action</h2>
          <p className="text-sm text-sky-50">Use Scan QR for speed or enter QR codes manually if labels are damaged.</p>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <HFButton
            label="Scan QR"
            icon={<ScanLine className="h-4 w-4" />}
            onClick={mockScanNext}
            className="bg-white text-brand-secondary hover:bg-sky-50"
          />
          <HFButton
            label="Enter QR code"
            icon={<KeyRound className="h-4 w-4" />}
            variant="secondary"
            onClick={() => document.getElementById("batch-manual-code")?.focus()}
            className="border-white/60 bg-white/10 text-white hover:bg-white/20"
          />
        </div>
      </section>

      <HFCard title="Manual QR code entry" subtitle="Add individual items to this batch without leaving the workflow.">
        <div className="space-y-4">
          <FormField
            id="batch-manual-code"
            label="QR code or asset ID"
            value={manualCode}
            onChange={setManualCode}
            placeholder="HF-P3-024 or VISION-041"
            icon={<KeyRound className="h-4 w-4" />}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <HFButton
              label="Add to batch"
              onClick={() => addAssetToBatch(manualCode)}
              disabled={!manualCode.trim() || batchIds.length >= MAX_BATCH}
            />
            <HFButton
              label="Clear batch"
              variant="secondary"
              onClick={() => setClearPrompt(true)}
              disabled={!batchIds.length}
            />
          </div>
        </div>
      </HFCard>

      <HFCard
        title="Scanned batch"
        subtitle={batchIds.length ? "Review the selected items before applying the action." : getBatchActionEmptyState(action)}
        right={batchIds.length ? <StatusChip tone="blue" label={`${batchIds.length} selected`} /> : null}
      >
        {batchAssets.length ? (
          <div ref={listRef} className="space-y-3">
            {batchAssets.map((asset) => {
              const safe = getSafeToUseMeta(asset);
              const exception = getBatchException(asset, action);
              return (
                <div key={asset.id} className="rounded-card border border-brand-border bg-white p-4 shadow-soft">
                  <div className="flex items-start gap-4">
                    <ProductImage productKey={asset.productKey} alt={asset.productName} size={60} />
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-brand-text">{asset.id}</p>
                          <p className="text-sm text-brand-muted">{asset.productName}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromBatch(asset.id)}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-brand-border text-brand-secondary"
                          aria-label={`Remove ${asset.id}`}
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <AssetStatusChip status={asset.status} />
                        <StatusChip tone={safe.tone} label={safe.label} />
                        <StatusChip tone={getAssetOperationalTone(asset)} label={getAssetOperationalLabel(asset)} />
                      </div>
                      <div className="flex flex-wrap gap-2 text-sm text-brand-muted">
                        <span>{asset.location}</span>
                        {asset.alerts?.[0] ? <span>• {asset.alerts[0]}</span> : null}
                      </div>
                      {exception ? <StatusChip tone="red" label={exception} /> : <StatusChip tone="green" label="Ready for batch action" />}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState title="No items in this batch" description={getBatchActionEmptyState(action)} />
        )}
      </HFCard>

      <HFCard title="Review batch" subtitle="Eligible items can continue. Exceptions stay visible for quick handling.">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-card bg-emerald-50 p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">Ready</p>
            <p className="mt-2 text-xl font-bold text-brand-text">{eligible.length}</p>
            <p className="mt-1 text-sm text-brand-muted">Items can continue into this batch action.</p>
          </div>
          <div className="rounded-card bg-rose-50 p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-rose-700">Exceptions</p>
            <p className="mt-2 text-xl font-bold text-brand-text">{exceptions.length}</p>
            <p className="mt-1 text-sm text-brand-muted">Items that need individual review before continuing.</p>
          </div>
        </div>
      </HFCard>

      {exceptions.length ? (
        <HFCard title="Exceptions to review" subtitle="These items are not suitable for this action right now.">
          <div className="space-y-3">
            {exceptions.map(({ asset, reason }) => (
              <div key={asset.id} className="rounded-card border border-rose-100 bg-rose-50 p-4">
                <p className="text-sm font-semibold text-brand-text">{asset.id}</p>
                <p className="text-sm text-brand-muted">{asset.productName}</p>
                <p className="mt-2 text-sm font-semibold text-rose-700">{reason}</p>
              </div>
            ))}
          </div>
        </HFCard>
      ) : null}

      <HFCard title="Recent batches" subtitle="Useful shortcuts for demos and repeat operational flows.">
        {recentBatches.length ? (
          <div className="space-y-3">
            {recentBatches.map((batch) => (
              <button
                key={batch.id}
                type="button"
                onClick={() => router.push(`/batch/${batch.action}?reopen=${batch.id}`)}
                className="w-full rounded-card border border-brand-border bg-slate-50 p-4 text-left"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-brand-text">{batchActionMeta[batch.action].label}</p>
                    <p className="text-sm text-brand-muted">
                      {batch.successCount} updated • {batch.exceptionCount} exceptions
                    </p>
                  </div>
                  <StatusChip tone="blue" label={timeAgo(batch.createdAt)} />
                </div>
              </button>
            ))}
          </div>
        ) : (
          <EmptyState title="No recent batches" description="Applied batches will appear here so teams can reopen them during demos." />
        )}
      </HFCard>

      <div className="sticky bottom-4 z-20">
        <div className="rounded-[1.75rem] border border-brand-border bg-white/95 p-4 shadow-soft backdrop-blur">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-brand-text">Batch action</p>
              <p className="text-sm text-brand-muted">
                {eligible.length} ready, {exceptions.length} exceptions
              </p>
            </div>
            {batchIds.length ? <StatusChip tone="blue" label={`${batchIds.length} scanned`} /> : null}
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <HFButton label="Continue scanning" variant="secondary" onClick={mockScanNext} disabled={batchIds.length >= MAX_BATCH} />
            <HFButton label="View exceptions" variant="secondary" onClick={() => listRef.current?.scrollIntoView({ behavior: "smooth" })} disabled={!exceptions.length} />
            <HFButton
              label={`Apply action to ${eligible.length} item${eligible.length === 1 ? "" : "s"}`}
              onClick={applyAction}
              disabled={!eligible.length}
            />
          </div>
        </div>
      </div>

      <BottomSheet
        visible={clearPrompt}
        title="Clear batch"
        subtitle="Remove all scanned items from this temporary batch?"
        onClose={() => setClearPrompt(false)}
        footer={
          <div className="grid gap-3 sm:grid-cols-2">
            <HFButton label="Keep batch" variant="secondary" onClick={() => setClearPrompt(false)} />
            <HFButton
              label="Clear all"
              variant="danger"
              icon={<Trash2 className="h-4 w-4" />}
              onClick={() => {
                setBatchIds([]);
                setClearPrompt(false);
              }}
            />
          </div>
        }
      >
        <p className="text-sm leading-6 text-brand-muted">
          This only clears the temporary selection. No asset updates will be made until you apply the batch action.
        </p>
      </BottomSheet>
    </ScreenShell>
  );
}
