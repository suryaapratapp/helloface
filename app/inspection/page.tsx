"use client";

export const dynamic = "force-dynamic";

import { useEffect, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useRouter } from "next/navigation";

import { FormField } from "@/components/FormField";
import { HFButton } from "@/components/HFButton";
import { HFCard } from "@/components/HFCard";
import { ProductImage } from "@/components/ProductImage";
import { ScreenShell } from "@/components/ScreenShell";
import { SegmentedControl } from "@/components/SegmentedControl";
import { StatusChip } from "@/components/StatusChip";
import { useAssetStore } from "@/store/useAssetStore";
import { useSessionStore } from "@/store/useSessionStore";
import { getAssetLifecycleLabel, getSafeToUseMeta, isP3Product } from "@/utils/status";

interface InspectionForm {
  visualCondition: string;
  fitSealCondition: string;
  strapCondition: string;
  filterCondition: string;
  visibility: string;
  overall: string;
  notes: string;
}

const resultOptions = [
  { label: "Good", value: "good" },
  { label: "Review", value: "review" },
  { label: "Fail", value: "fail" },
];

export default function InspectionPage() {
  const router = useRouter();
  const { assets, updateAssetStatus } = useAssetStore();
  const user = useSessionStore((state) => state.user);
  const eligibleAssets = assets.filter((asset) => ["washed", "returned", "quarantined", "inspected"].includes(asset.status));
  const [selectedId, setSelectedId] = useState<string | undefined>(eligibleAssets[0]?.id);
  const asset = useMemo(() => eligibleAssets.find((entry) => entry.id === selectedId) ?? eligibleAssets[0], [eligibleAssets, selectedId]);
  const { control, handleSubmit, reset, watch } = useForm<InspectionForm>({
    defaultValues: {
      visualCondition: "good",
      fitSealCondition: "good",
      strapCondition: "good",
      filterCondition: "good",
      visibility: "good",
      overall: "approved",
      notes: "",
    },
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const assetId = params.get("assetId") ?? undefined;
    if (assetId) setSelectedId(assetId);
  }, []);

  useEffect(() => {
    reset({
      visualCondition: "good",
      fitSealCondition: "good",
      strapCondition: "good",
      filterCondition: "good",
      visibility: "good",
      overall: "approved",
      notes: asset?.quarantineReason ?? "",
    });
  }, [asset?.id, asset?.quarantineReason, reset]);

  if (!asset) {
    return (
      <ScreenShell title="Inspection" subtitle="No items are waiting for validation right now.">
        <HFButton label="Return to dashboard" onClick={() => router.replace("/dashboard")} className="max-w-xs" />
      </ScreenShell>
    );
  }

  const onSubmit = handleSubmit((values) => {
    const map = {
      approved: "in_storage",
      quarantine: "quarantined",
      review: "quarantined",
      eol: "end_of_life",
    } as const;

    updateAssetStatus({
      assetId: asset.id,
      status: map[values.overall as keyof typeof map],
      actor: user?.name ?? "Demo user",
      note: values.notes || "Inspection completed in mobile web workflow.",
    });
    router.replace(`/item/${asset.id}`);
  });

  return (
    <ScreenShell title="Inspection and validation" subtitle="Clinical validation with short, structured checks.">
      <HFCard title="Select asset" subtitle="Choose a washed, returned, or quarantined mask">
        <div className="flex flex-wrap gap-2">
          {eligibleAssets.map((entry) => (
            <button
              key={entry.id}
              type="button"
              onClick={() => setSelectedId(entry.id)}
              className={`rounded-full px-4 py-2 text-sm font-bold ${
                selectedId === entry.id ? "bg-brand-secondary text-white" : "bg-white text-brand-secondary ring-1 ring-brand-border"
              }`}
            >
              {entry.id}
            </button>
          ))}
        </div>
      </HFCard>

      <HFCard title={asset.id} subtitle={`${asset.location} • ${asset.productName}`}>
        <form className="space-y-5" onSubmit={onSubmit}>
          <div className="rounded-card bg-slate-50 p-4">
            <div className="flex items-start gap-4">
              <ProductImage productKey={asset.productKey} alt={asset.productName} size={72} />
              <div className="space-y-2">
                <p className="text-base font-semibold text-brand-text">{asset.productName}</p>
                <div className="flex flex-wrap gap-2">
                  <StatusChip tone={getSafeToUseMeta(asset).tone} label={getSafeToUseMeta(asset).label} />
                  <StatusChip tone="blue" label={getAssetLifecycleLabel(asset)} />
                </div>
                <p className="text-sm text-brand-muted">
                  {isP3Product(asset)
                    ? `Filter due ${asset.filterReplacementDueDate?.slice(0, 10) ?? "not set"}`
                    : `${asset.washes}/${asset.washLimit ?? 75} washes used`}
                </p>
              </div>
            </div>
          </div>
          {[
            ["Visual condition", "visualCondition"],
            ["Fit / seal condition", "fitSealCondition"],
            ["Strap condition", "strapCondition"],
            ["Filter condition", "filterCondition"],
            ["Visibility", "visibility"],
          ].map(([label, name]) => (
            <div key={name} className="space-y-2">
              <p className="text-sm font-semibold text-brand-text">{label}</p>
              <Controller
                control={control}
                name={name as keyof InspectionForm}
                render={({ field }) => <SegmentedControl options={resultOptions} value={field.value} onChange={field.onChange} />}
              />
            </div>
          ))}
          <div className="space-y-2">
            <p className="text-sm font-semibold text-brand-text">Overall result</p>
            <Controller
              control={control}
              name="overall"
              render={({ field }) => (
                <SegmentedControl
                  options={[
                    { label: "Approve", value: "approved" },
                    { label: "Quarantine", value: "quarantine" },
                    { label: "Review", value: "review" },
                    { label: "End of life", value: "eol" },
                  ]}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          </div>
          <Controller
            control={control}
            name="notes"
            render={({ field }) => (
              <FormField
                label="Notes"
                value={field.value}
                onChange={field.onChange}
                multiline
                placeholder="Optional notes for validation, quarantine, or supervisor follow-up"
                helper={`Current outcome: ${watch("overall") === "approved" ? "approved for reuse" : watch("overall") === "review" ? "needs supervisor review" : watch("overall")}`}
              />
            )}
          />
          <HFButton label="Submit inspection" type="submit" />
        </form>
      </HFCard>
    </ScreenShell>
  );
}
