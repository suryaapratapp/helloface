"use client";

export const dynamic = "force-dynamic";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { HFButton } from "@/components/HFButton";
import { HFCard } from "@/components/HFCard";
import { InfoNote } from "@/components/InfoNote";
import { ProductImage } from "@/components/ProductImage";
import { ScreenShell } from "@/components/ScreenShell";
import { StatusChip } from "@/components/StatusChip";
import { HELLOFACE_COPY } from "@/constants/app";
import { useAssetStore } from "@/store/useAssetStore";
import { useSessionStore } from "@/store/useSessionStore";
import { QuarantineCheckKey } from "@/types/domain";
import { getDaysSince } from "@/utils/date";
import { getQuarantineUrgency } from "@/utils/status";

const labels: Record<QuarantineCheckKey, string> = {
  sealIntegrity: "Seal integrity",
  strapElasticity: "Strap elasticity",
  filterCondition: "Filter condition",
  visibility: "Visibility",
};

export default function QuarantinePage() {
  const router = useRouter();
  const { assets, updateAssetStatus } = useAssetStore();
  const user = useSessionStore((state) => state.user);
  const quarantined = assets.filter((asset) => asset.status === "quarantined");
  const [selectedId, setSelectedId] = useState<string | undefined>(quarantined[0]?.id);
  const selected = quarantined.find((asset) => asset.id === selectedId) ?? quarantined[0];
  const [checks, setChecks] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const assetId = params.get("assetId") ?? undefined;
    if (assetId) setSelectedId(assetId);
  }, []);

  useEffect(() => {
    if (selected?.pendingChecks) {
      setChecks(
        selected.pendingChecks.reduce<Record<string, boolean>>((acc, key) => {
          acc[key] = false;
          return acc;
        }, {}),
      );
    }
  }, [selected?.id, selected?.pendingChecks]);

  const allPassed = useMemo(
    () => Object.values(checks).length > 0 && Object.values(checks).every(Boolean),
    [checks],
  );

  if (!selected) {
    return (
      <ScreenShell title="Quarantine" subtitle="No items are currently held in quarantine.">
        <InfoNote text="When assets are held for controlled review, they will appear here with pending checks and release outcomes." />
      </ScreenShell>
    );
  }

  const complete = (status: "in_storage" | "quarantined" | "end_of_life", note: string) => {
    updateAssetStatus({
      assetId: selected.id,
      status,
      actor: user?.name ?? "Demo user",
      note,
    });
    if (status === "in_storage") router.replace(`/item/${selected.id}`);
  };

  return (
    <ScreenShell title="Quarantine module" subtitle="Controlled holding, verification, and release decisions.">
      <InfoNote text={HELLOFACE_COPY.quarantineNote} />
      <HFCard title="Quarantined items" subtitle="Reason chips and supervisor readiness">
        <div className="space-y-4">
          {quarantined.map((asset) => (
            <button
              key={asset.id}
              type="button"
              onClick={() => setSelectedId(asset.id)}
              className={`w-full rounded-card border bg-white p-4 text-left shadow-soft ${
                selectedId === asset.id ? "border-brand-primary" : "border-brand-border"
              }`}
            >
              <div className="flex items-start gap-4">
                <ProductImage productKey={asset.productKey} alt={asset.productName} size={60} />
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-brand-text">{asset.id}</p>
                      <p className="text-sm text-brand-muted">{asset.productName}</p>
                    </div>
                    <StatusChip tone={getQuarantineUrgency(asset).tone} label={getQuarantineUrgency(asset).label} />
                  </div>
                  <p className="text-sm text-brand-text">{asset.quarantineReason ?? "Held for controlled review."}</p>
                  <div className="flex flex-wrap gap-2">
                    <StatusChip tone="yellow" label={`${getDaysSince(asset.lastUpdated) ?? 0}d in quarantine`} />
                    <StatusChip tone="blue" label={`${asset.pendingChecks?.length ?? 0} pending checks`} />
                    <StatusChip tone="blue" label={asset.location} />
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </HFCard>

      <HFCard title={selected.id} subtitle="Pending checks and release eligibility">
        <div className="space-y-4">
          <div className="rounded-card bg-slate-50 p-4">
            <div className="flex items-start gap-4">
              <ProductImage productKey={selected.productKey} alt={selected.productName} size={72} />
              <div className="space-y-2">
                <p className="text-base font-semibold text-brand-text">{selected.productName}</p>
                <p className="text-sm text-brand-secondary">{selected.id}</p>
                <p className="text-sm leading-6 text-brand-text">{selected.quarantineReason}</p>
                <div className="flex flex-wrap gap-2">
                  <StatusChip tone={getQuarantineUrgency(selected).tone} label={getQuarantineUrgency(selected).label} />
                  <StatusChip tone="yellow" label={`${getDaysSince(selected.lastUpdated) ?? 0}d in quarantine`} />
                  <StatusChip tone="blue" label={`${selected.pendingChecks?.length ?? 0} checks remaining`} />
                </div>
              </div>
            </div>
          </div>
          <div className="space-y-3">
            {(selected.pendingChecks ?? []).map((check) => (
              <button
                key={check}
                type="button"
                onClick={() => setChecks((current) => ({ ...current, [check]: !current[check] }))}
                className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left ${
                  checks[check] ? "border-emerald-300 bg-emerald-50" : "border-brand-border bg-brand-surface"
                }`}
              >
                <span className="text-sm font-semibold text-brand-text">{labels[check]}</span>
                <StatusChip tone={checks[check] ? "green" : "yellow"} label={checks[check] ? "Passed" : "Pending"} />
              </button>
            ))}
          </div>
          <StatusChip tone={allPassed ? "green" : "yellow"} label={allPassed ? "Eligible for release" : "Needs supervisor review"} />
        </div>
      </HFCard>

      <HFCard title="Outcomes" subtitle="Clear decisions for busy operational use">
        <div className="grid gap-3 sm:grid-cols-2">
          <HFButton label="Pass and release" onClick={() => complete("in_storage", "Released after quarantine checks passed.")} disabled={!allPassed} />
          <HFButton label="Remain quarantined" variant="secondary" onClick={() => complete("quarantined", "Remains in controlled holding for further review.")} />
          <HFButton label="Mark damaged" variant="ghost" onClick={() => router.push(`/report-issue?itemId=${selected.id}`)} />
          <HFButton label="Mark end of life" variant="danger" onClick={() => complete("end_of_life", "Failed quarantine release checks.")} />
        </div>
      </HFCard>
    </ScreenShell>
  );
}
