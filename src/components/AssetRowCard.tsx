"use client";

import { ChevronRight } from "lucide-react";

import { ProductImage } from "@/components/ProductImage";
import { AssetStatusChip, StatusChip } from "@/components/StatusChip";
import { ProgressBar } from "@/components/ProgressBar";
import { Asset } from "@/types/domain";
import { formatDate, formatDateTime } from "@/utils/date";
import {
  getAssetLifecycleLabel,
  getAssetOperationalLabel,
  getAssetOperationalTone,
  getSafeToUseMeta,
  isP3Product,
} from "@/utils/status";

export const AssetRowCard = ({
  asset,
  onClick,
}: {
  asset: Asset;
  onClick?: () => void;
}) => {
  const tone = getAssetOperationalTone(asset);
  const safeToUse = getSafeToUseMeta(asset);

  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full rounded-card border border-brand-border bg-white p-4 text-left shadow-soft transition hover:-translate-y-0.5"
    >
      <div className="flex gap-4">
        <ProductImage productKey={asset.productKey} alt={asset.productName} />
        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="text-base font-semibold text-brand-text">{asset.id}</p>
              <p className="text-sm text-brand-muted">
                {asset.productName} • {asset.batchNumber}
              </p>
            </div>
            <ChevronRight className="mt-1 h-5 w-5 text-brand-soft" />
          </div>
          <div className="flex flex-wrap gap-2">
            <AssetStatusChip status={asset.status} />
            <StatusChip tone={safeToUse.tone} label={safeToUse.label} />
            <StatusChip tone={tone} label={getAssetLifecycleLabel(asset)} />
          </div>
        </div>
      </div>
      <div className="mt-4">
        {isP3Product(asset) ? (
          <div className="grid gap-1 rounded-2xl bg-slate-50 p-3 text-sm sm:grid-cols-2">
            <div>
              <p className="font-semibold text-brand-text">Filter status</p>
              <p className="text-brand-muted">{getAssetOperationalLabel(asset)}</p>
            </div>
            <div>
              <p className="font-semibold text-brand-text">Next filter due</p>
              <p className="text-brand-muted">
                {asset.filterReplacementDueDate ? formatDate(asset.filterReplacementDueDate) : "Not set"}
              </p>
            </div>
          </div>
        ) : (
          <ProgressBar value={asset.washes} max={asset.washLimit ?? 75} tone={tone} />
        )}
      </div>
      <div className="mt-4 grid gap-3 text-sm text-brand-muted sm:grid-cols-2">
        <div>
          <p className="font-semibold text-brand-text">Location</p>
          <p>{asset.location}</p>
        </div>
        <div>
          <p className="font-semibold text-brand-text">Last update</p>
          <p>{formatDateTime(asset.lastUpdated)}</p>
        </div>
      </div>
      {asset.alerts?.length ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {asset.alerts.slice(0, 2).map((alert) => (
            <span key={alert} className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
              {alert}
            </span>
          ))}
        </div>
      ) : null}
    </button>
  );
};
