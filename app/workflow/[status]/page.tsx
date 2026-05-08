"use client";

export const dynamic = "force-dynamic";

import { useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import { useParams, useRouter, useSearchParams } from "next/navigation";

import { AssetStatusChip, StatusChip } from "@/components/StatusChip";
import { FormField } from "@/components/FormField";
import { HFButton } from "@/components/HFButton";
import { HFCard } from "@/components/HFCard";
import { ProductImage } from "@/components/ProductImage";
import { ScreenShell } from "@/components/ScreenShell";
import { useAssetStore } from "@/store/useAssetStore";
import { useSessionStore } from "@/store/useSessionStore";
import { AssetStatus, BatchActionKey } from "@/types/domain";
import { formatDateTime } from "@/utils/date";
import { getAssetOperationalLabel, getSafeToUseMeta, statusMeta } from "@/utils/status";

const workflowCopy: Partial<Record<AssetStatus, { title: string; helper: string; button: string }>> = {
  in_storage: { title: "Release from quarantine", helper: "Return approved item to use.", button: "Confirm release" },
  in_use: { title: "Mark in use", helper: "Allocate this mask to active clinical use with a minimal audit trail.", button: "Confirm in use" },
  returned: { title: "Mark as returned", helper: "Item has come back from use.", button: "Confirm return" },
  washed: { title: "Mark washed / cleaned", helper: "Decontamination completed.", button: "Confirm wash complete" },
  inspected: { title: "Start inspection", helper: "Begin safety checks.", button: "Continue to inspection" },
  quarantined: { title: "Quarantine", helper: "Hold item for review.", button: "Confirm quarantine" },
  end_of_life: { title: "Mark end of life", helper: "Remove item permanently.", button: "Confirm end of life" },
};

interface WorkflowForm {
  operatorName: string;
  notes: string;
}

const statusToBatchAction: Partial<Record<AssetStatus, BatchActionKey>> = {
  inspected: "inspection",
  washed: "washed",
  returned: "returned",
  in_use: "in_use",
  quarantined: "quarantined",
};

export default function WorkflowPage() {
  const router = useRouter();
  const params = useParams<{ status: AssetStatus }>();
  const searchParams = useSearchParams();
  const { assets, applyBatchAction, updateAssetStatus } = useAssetStore();
  const user = useSessionStore((state) => state.user);
  const copy = workflowCopy[params.status] ?? workflowCopy.returned!;
  const assetId = searchParams.get("assetId");
  const assetIds = useMemo(
    () =>
      (searchParams.get("assetIds") ?? "")
        .split(",")
        .map((value) => value.trim())
        .filter(Boolean),
    [searchParams],
  );
  const exceptionCount = Number(searchParams.get("exceptionCount") ?? "0");
  const batchAction = (searchParams.get("batchAction") as BatchActionKey | null) ?? statusToBatchAction[params.status] ?? null;

  const selectedAssets = useMemo(() => {
    if (assetIds.length) {
      return assetIds
        .map((id) => assets.find((entry) => entry.id === id))
        .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));
    }
    const single =
      assets.find((entry) => entry.id === assetId) ??
      assets.find((entry) => entry.status !== params.status) ??
      assets[0];
    return single ? [single] : [];
  }, [assetId, assetIds, assets, params.status]);

  const asset = selectedAssets[0];
  const isBatch = selectedAssets.length > 1;

  const { control, handleSubmit } = useForm<WorkflowForm>({
    defaultValues: {
      operatorName: user?.name ?? "",
      notes: "",
    },
  });

  if (!asset || !selectedAssets.length) {
    return (
      <ScreenShell title="Workflow unavailable" subtitle="No suitable asset is available in the mock dataset.">
        <HFButton label="Back to dashboard" onClick={() => router.replace("/dashboard")} className="max-w-xs" />
      </ScreenShell>
    );
  }

  const onSubmit = handleSubmit((values) => {
    if (isBatch && batchAction) {
      applyBatchAction({
        action: batchAction,
        assetIds: selectedAssets.map((entry) => entry.id),
        actor: values.operatorName || user?.name || "Demo user",
        note: values.notes || copy.helper,
        exceptionCount,
      });
      router.replace("/dashboard");
      return;
    }

    updateAssetStatus({
      assetId: asset.id,
      status: params.status,
      actor: values.operatorName || user?.name || "Demo user",
      note: values.notes || copy.helper,
    });
    router.replace(`/item/${asset.id}`);
  });

  return (
    <ScreenShell
      title={copy.title}
      subtitle={
        isBatch
          ? `${copy.helper} Review the selected items before you confirm this batch action.`
          : copy.helper
      }
    >
      <HFCard
        title={isBatch ? `${selectedAssets.length} items selected` : asset.id}
        subtitle={
          isBatch
            ? exceptionCount
              ? `${exceptionCount} item${exceptionCount === 1 ? "" : "s"} still need separate review.`
              : "All selected items are ready to continue."
            : `${asset.productName} • ${statusMeta[asset.status].label}`
        }
      >
        <div className="space-y-3">
          {selectedAssets.map((entry) => {
            const safe = getSafeToUseMeta(entry);
            return (
              <div key={entry.id} className="rounded-card border border-brand-border bg-slate-50 p-4">
                <div className="flex items-start gap-4">
                  <ProductImage productKey={entry.productKey} alt={entry.productName} size={60} />
                  <div className="min-w-0 flex-1 space-y-2">
                    <div>
                      <p className="text-sm font-semibold text-brand-text">{entry.id}</p>
                      <p className="text-sm text-brand-muted">{entry.productName}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <AssetStatusChip status={entry.status} />
                      <StatusChip tone={safe.tone} label={safe.label} />
                      <StatusChip tone="blue" label={getAssetOperationalLabel(entry)} />
                    </div>
                    <p className="text-sm text-brand-muted">{entry.location}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </HFCard>

      <HFCard title="Confirmation details" subtitle="Record who is carrying out this step and add any useful note for traceability.">
        <form className="space-y-4" onSubmit={onSubmit}>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-brand-text">Timestamp</p>
            <p className="text-sm text-brand-muted">{formatDateTime(new Date().toISOString())}</p>
          </div>
          <Controller
            control={control}
            name="operatorName"
            render={({ field }) => (
              <FormField
                label="Operator name"
                value={field.value}
                onChange={field.onChange}
                placeholder="Operator completing this step"
              />
            )}
          />
          <Controller
            control={control}
            name="notes"
            render={({ field }) => (
              <FormField
                label="Notes (optional)"
                value={field.value}
                onChange={field.onChange}
                placeholder="Short note for traceability"
                multiline
              />
            )}
          />
          <HFButton
            label={
              isBatch
                ? `Confirm ${selectedAssets.length} item${selectedAssets.length === 1 ? "" : "s"}`
                : copy.button
            }
            type="submit"
          />
        </form>
      </HFCard>
    </ScreenShell>
  );
}
