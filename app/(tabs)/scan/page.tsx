"use client";

import { Eye, KeyRound, QrCode, ScanLine, ShieldAlert, ShieldCheck, TriangleAlert, Undo2, Wrench } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { ActionOptionCard } from "@/components/ActionOptionCard";
import { ProductImage } from "@/components/ProductImage";
import { AssetStatusChip, StatusChip } from "@/components/StatusChip";
import { BottomSheet } from "@/components/BottomSheet";
import { FormField } from "@/components/FormField";
import { HFButton } from "@/components/HFButton";
import { HFCard } from "@/components/HFCard";
import { InfoNote } from "@/components/InfoNote";
import { ScreenShell } from "@/components/ScreenShell";
import { useAssetStore } from "@/store/useAssetStore";
import { useToastStore } from "@/store/useToastStore";
import { Asset } from "@/types/domain";
import {
  getAssetLifecycleLabel,
  getAssetOperationalLabel,
  getAssetOperationalTone,
  getNextSuggestedAction,
  getSafeToUseMeta,
  isP3Product,
} from "@/utils/status";

const actionMeta = {
  returned: { label: "Mark as returned", helper: "Item has come back from use", icon: <Undo2 className="h-5 w-5" /> },
  washed: { label: "Mark washed / cleaned", helper: "Decontamination completed", icon: <ShieldCheck className="h-5 w-5" /> },
  inspected: { label: "Start inspection", helper: "Begin safety checks", icon: <ShieldCheck className="h-5 w-5" /> },
  quarantined: { label: "Quarantine", helper: "Hold item for review", icon: <ShieldAlert className="h-5 w-5" /> },
  in_storage: { label: "Release from quarantine", helper: "Return approved item to use", icon: <ShieldCheck className="h-5 w-5" /> },
  end_of_life: { label: "Mark end of life", helper: "Remove item permanently", icon: <TriangleAlert className="h-5 w-5" /> },
} as const;

const actionGroups = [
  { title: "Common actions", subtitle: "The most frequent next steps", items: ["returned", "washed", "inspected"] as const },
  { title: "Review actions", subtitle: "Use when an item needs checks or release", items: ["quarantined", "in_storage"] as const },
  { title: "Exception actions", subtitle: "Use for issues, public checks, or removal", items: ["end_of_life"] as const },
] as const;

export default function ScanPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { assets, scanAsset, recentScans } = useAssetStore();
  const showToast = useToastStore((state) => state.showToast);
  const [manualCode, setManualCode] = useState("");
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [sheetVisible, setSheetVisible] = useState(false);
  const [actionHelp, setActionHelp] = useState<{ title: string; copy: string } | null>(null);
  const isSearchMode = searchParams.get("mode") === "search";

  const mockTarget = useMemo(
    () => assets.find((asset) => asset.status !== "end_of_life")?.code ?? "HF-VSM-011",
    [assets],
  );

  useEffect(() => {
    if (searchParams.get("manual") === "1") {
      document.getElementById("scan-manual-code")?.focus();
    }
  }, [searchParams]);
  const demoScans = useMemo(
    () => assets.filter((asset) => ["VISION-011", "VISION-071", "P3-024", "P3-028"].includes(asset.id)),
    [assets],
  );

  const runScan = async (code: string) => {
    const asset = await scanAsset(code);
    if (!asset) {
      showToast({
        title: "Item not found",
        message: "Check the code or select one of the recent items.",
        tone: "warning",
      });
      return;
    }
    if (isSearchMode) {
      showToast({
        title: "Item found",
        message: `${asset.id} is ready to review.`,
        tone: "success",
      });
      router.push(`/item/${asset.id}`);
      return;
    }
    if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(40);
    setSelectedAsset(asset);
    setSheetVisible(true);
  };

  const suggestion = selectedAsset ? getNextSuggestedAction(selectedAsset) : null;
  const safeToUse = selectedAsset ? getSafeToUseMeta(selectedAsset) : null;

  return (
    <ScreenShell
      title={isSearchMode ? "Search item" : "Scan item"}
      subtitle={
        isSearchMode
          ? "Scan a QR code or enter an item code to open the correct record quickly."
          : "Scan, confirm the item, and choose the next action in one quick flow."
      }
    >
      <section className="rounded-[2rem] bg-gradient-to-b from-brand-secondary via-[#246b8f] to-brand-primary p-5 text-white shadow-glass">
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-sky-100">Fast scan zone</p>
          <h2 className="text-2xl font-bold tracking-tight">
            {isSearchMode ? "Point the browser scanner at a HelloFace code" : "Point the browser scanner at a HelloFace code"}
          </h2>
          <p className="text-sm text-sky-50">
            {isSearchMode
              ? "Open the item record straight away after scan for a faster search flow."
              : "After scan, we’ll bring the most likely next action to the top."}
          </p>
        </div>
        <div className="scan-grid relative mt-5 flex h-[18rem] items-center justify-center rounded-[1.75rem] border border-white/30 bg-white/10">
          <div className="absolute inset-x-8 top-1/2 h-px -translate-y-1/2 bg-cyan-200/70 blur-[1px] scan-line" />
          <div className="flex h-44 w-[76%] flex-col items-center justify-center gap-4 rounded-[1.75rem] border-2 border-cyan-100/80">
            <ScanLine className="h-12 w-12" />
            <p className="max-w-[12rem] text-center text-sm text-sky-50">Mocked camera preview for the mobile browser demo</p>
          </div>
        </div>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <HFButton
            label={isSearchMode ? `Mock scan and open ${mockTarget}` : `Mock scan ${mockTarget}`}
            onClick={() => runScan(mockTarget)}
            className="bg-white text-brand-secondary hover:bg-sky-50"
          />
          <button
            type="button"
            onClick={() => {
              if (isSearchMode) {
                router.push("/scan");
                return;
              }
              setActionHelp({
                title: "How actions work",
                copy: "Each action includes a short plain-English helper so staff can move quickly without reading a long explanation first.",
              });
            }}
            className="rounded-2xl border border-white/40 px-4 py-3 text-sm font-semibold text-white"
          >
            {isSearchMode ? "Open action flow" : "What do actions mean?"}
          </button>
        </div>
      </section>

      <HFCard
        title="Quick demo scans"
        subtitle={
          isSearchMode
            ? "Use these sample items to open believable records quickly during the demo."
            : "Use these sample items to show different operational states quickly."
        }
      >
        <div className="grid gap-3 sm:grid-cols-2">
          {demoScans.map((asset) => (
            <button
              key={asset.id}
              type="button"
              onClick={() => runScan(asset.code)}
              className="flex min-h-16 items-center gap-3 rounded-2xl border border-brand-border px-4 py-3 text-left hover:bg-slate-50"
            >
              <ProductImage productKey={asset.productKey} alt={asset.productName} size={48} />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-brand-text">{asset.id}</p>
                <p className="truncate text-sm text-brand-muted">{asset.alerts?.[0] ?? getAssetOperationalLabel(asset)}</p>
              </div>
            </button>
          ))}
        </div>
      </HFCard>

      <HFCard
        title="Manual code entry"
        subtitle={
          isSearchMode
            ? "Use this if the QR is damaged or you already know the asset code."
            : "Use this if the QR is damaged or you already know the item code."
        }
      >
        <div className="space-y-4">
          <FormField
            id="scan-manual-code"
            label="Enter asset ID or code"
            value={manualCode}
            onChange={setManualCode}
            placeholder="VISION-071 or HF-P3-028"
            icon={<KeyRound className="h-4 w-4" />}
          />
          <HFButton
            label={isSearchMode ? "Open item" : "Find item"}
            variant="secondary"
            onClick={() => runScan(manualCode)}
            disabled={!manualCode.trim()}
          />
        </div>
      </HFCard>

      <HFCard
        title="Recent scans"
        subtitle={
          isSearchMode
            ? "Tap a recent item to reopen it without typing."
            : "Tap a recent item to handle it again quickly."
        }
      >
        <div className="grid gap-3">
          {recentScans.length ? (
            recentScans.map((asset) => (
              <button
                key={asset.id}
                type="button"
                onClick={() => runScan(asset.code)}
                className="flex w-full items-center gap-4 rounded-2xl border border-brand-border px-4 py-3 text-left hover:bg-slate-50"
              >
                <ProductImage productKey={asset.productKey} alt={asset.productName} size={52} />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-brand-text">{asset.id}</p>
                  <p className="text-sm text-brand-muted">{asset.productName}</p>
                  <p className="text-xs font-semibold uppercase tracking-wide text-brand-soft">{asset.location}</p>
                </div>
              </button>
            ))
          ) : (
            <InfoNote text="Recent items will appear here so repeat tasks stay fast during busy shifts." />
          )}
        </div>
      </HFCard>

      <BottomSheet
        visible={sheetVisible}
        title={selectedAsset ? `${selectedAsset.id} scanned` : "Scan success"}
        subtitle="Choose the next action quickly. The top action is the most likely one."
        onClose={() => setSheetVisible(false)}
      >
        {selectedAsset ? (
          <div className="space-y-4">
            <div className="flex items-start gap-4 rounded-card bg-slate-50 p-4">
              <ProductImage productKey={selectedAsset.productKey} alt={selectedAsset.productName} size={72} />
              <div className="space-y-2">
                <p className="text-lg font-semibold text-brand-text">{selectedAsset.productName}</p>
                <p className="text-sm font-semibold text-brand-secondary">{selectedAsset.id}</p>
                <div className="flex flex-wrap gap-2">
                  <AssetStatusChip status={selectedAsset.status} />
                  {safeToUse ? <StatusChip tone={safeToUse.tone} label={safeToUse.label} /> : null}
                  <StatusChip tone={getAssetOperationalTone(selectedAsset)} label={getAssetLifecycleLabel(selectedAsset)} />
                </div>
                <p className="text-sm text-brand-muted">{getAssetOperationalLabel(selectedAsset)}</p>
                {isP3Product(selectedAsset) ? (
                  <p className="text-sm text-brand-muted">Filter due: {selectedAsset.filterReplacementDueDate?.slice(0, 10) ?? "Not set"}</p>
                ) : null}
                {selectedAsset.alerts?.length ? (
                  <div className="flex flex-wrap gap-2">
                    {selectedAsset.alerts.slice(0, 2).map((alert) => (
                      <span key={alert} className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                        {alert}
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>

            {suggestion ? (
              <HFCard title="Recommended next step" subtitle="This is the most likely action based on the current item state.">
                <div className="space-y-3">
                  {isP3Product(selectedAsset) && getAssetOperationalTone(selectedAsset) !== "green" ? (
                    <ActionOptionCard
                      title="Replace filter"
                      helper="Record a completed filter change"
                      icon={<QrCode className="h-5 w-5" />}
                      onClick={() => {
                        setSheetVisible(false);
                        router.push(`/item/${selectedAsset.id}?sheet=filter`);
                      }}
                      onExplain={() => setActionHelp({ title: "Replace filter", copy: "Open the filter service sheet to record a new filter and recalculate the next due date." })}
                    />
                  ) : null}
                  <ActionOptionCard
                    title={suggestion.label}
                    helper={suggestion.helperLabel}
                    icon={<QrCode className="h-5 w-5" />}
                    onClick={() => {
                      setSheetVisible(false);
                      router.push(`/workflow/${suggestion.status}?assetId=${selectedAsset.id}`);
                    }}
                    onExplain={() => setActionHelp({ title: suggestion.label, copy: suggestion.description })}
                  />
                </div>
              </HFCard>
            ) : null}

            {actionGroups.map((group) => (
              <HFCard key={group.title} title={group.title} subtitle={group.subtitle}>
                <div className="grid gap-3">
                  {group.items.map((status) => {
                    const meta = actionMeta[status];
                    return (
                      <ActionOptionCard
                        key={status}
                        title={meta.label}
                        helper={meta.helper}
                        icon={meta.icon}
                        onClick={() => {
                          setSheetVisible(false);
                          if (status === "inspected") {
                            router.push(`/inspection?assetId=${selectedAsset.id}`);
                            return;
                          }
                          router.push(`/workflow/${status}?assetId=${selectedAsset.id}`);
                        }}
                        onExplain={() => setActionHelp({ title: meta.label, copy: meta.helper })}
                      />
                    );
                  })}
                  {group.title === "Exception actions" ? (
                    <>
                      <ActionOptionCard
                        title="Report issue"
                        helper="Log damage or concern"
                        icon={<Wrench className="h-5 w-5" />}
                        onClick={() => {
                          setSheetVisible(false);
                          router.push(`/report-issue?itemId=${selectedAsset.id}`);
                        }}
                        onExplain={() => setActionHelp({ title: "Report issue", copy: "Use this when the item is damaged, unclear, faulty, or raises a safety concern." })}
                      />
                      <ActionOptionCard
                        title="Open public QR page"
                        helper="View product info page"
                        icon={<Eye className="h-5 w-5" />}
                        onClick={() => {
                          setSheetVisible(false);
                          router.push(`/public/${selectedAsset.id}`);
                        }}
                        onExplain={() => setActionHelp({ title: "Open public QR page", copy: "Open the public-facing product information page linked to this item." })}
                      />
                    </>
                  ) : null}
                </div>
              </HFCard>
            ))}
          </div>
        ) : null}
      </BottomSheet>

      <BottomSheet
        visible={!!actionHelp}
        title={actionHelp?.title ?? "Action help"}
        subtitle={actionHelp?.copy ?? ""}
        onClose={() => setActionHelp(null)}
      >
        <InfoNote
          text={
            actionHelp?.copy ??
            (isSearchMode
              ? "Use Search item when you want to open a record quickly without going through the action sheet."
              : "")
          }
        />
      </BottomSheet>
    </ScreenShell>
  );
}
