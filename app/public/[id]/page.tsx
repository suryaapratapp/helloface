"use client";

import { useParams, useRouter } from "next/navigation";

import { BrandMark } from "@/components/BrandMark";
import { EmptyState } from "@/components/EmptyState";
import { HFButton } from "@/components/HFButton";
import { ProductImage } from "@/components/ProductImage";
import { PublicInfoSection } from "@/components/PublicInfoSection";
import { ScreenShell } from "@/components/ScreenShell";
import { AssetStatusChip, StatusChip } from "@/components/StatusChip";
import { HELLOFACE_COPY, MANUAL_LINKS, PRODUCT_CATALOG } from "@/constants/app";
import { useAssetStore } from "@/store/useAssetStore";
import { getAssetLifecycleLabel, getAssetOperationalLabel, getAssetOperationalTone } from "@/utils/status";

export default function PublicQrPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const assets = useAssetStore((state) => state.assets);
  const asset = assets.find((entry) => entry.id === params.id) ?? assets[0];

  if (!asset) {
    return (
      <ScreenShell title="Public product page" subtitle="Preparing traceability information.">
        <EmptyState title="No product available" description="This public page will appear once a tracked item is available." />
      </ScreenShell>
    );
  }

  const product = PRODUCT_CATALOG[asset.productKey];

  return (
    <ScreenShell title="Public product page" subtitle="A clean, trustworthy product view for non-logged-in users.">
      <section className="rounded-[2rem] border border-brand-border bg-white p-6 shadow-soft">
        <div className="mb-6">
          <BrandMark />
        </div>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <ProductImage productKey={asset.productKey} alt={asset.productName} size={112} />
          <div className="space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand-muted">{product.shortName}</p>
              <h1 className="text-3xl font-bold tracking-tight text-brand-text">{asset.productName}</h1>
              <p className="text-sm leading-6 text-brand-muted">{product.description}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <AssetStatusChip status={asset.status} />
              <StatusChip tone={getAssetOperationalTone(asset)} label={getAssetLifecycleLabel(asset)} />
              <StatusChip tone="blue" label={getAssetOperationalLabel(asset)} />
            </div>
          </div>
        </div>
      </section>

      <PublicInfoSection title="Public-safe traceability overview">
        <p>Tracked item ID: {asset.id}</p>
        <p>Current status: {asset.status.replace(/_/g, " ")}</p>
        <p>Facility: {asset.facility}</p>
      </PublicInfoSection>
      <PublicInfoSection title="Usage and maintenance">
        <p>{HELLOFACE_COPY.publicDescription}</p>
        <p>Instructions and maintenance documents can be linked here in a later connected release.</p>
      </PublicInfoSection>
      <PublicInfoSection title="Manufacturer and company information">
        <p>HelloFace Ltd. Placeholder manufacturer information and support contact details.</p>
      </PublicInfoSection>
      <PublicInfoSection title="Manuals and guidance">
        <div className="space-y-2">
          {MANUAL_LINKS.map((link) => (
            <p key={link.title} className="font-semibold text-brand-secondary">
              {link.title}
            </p>
          ))}
        </div>
      </PublicInfoSection>
      <HFButton label="Report issue or damage" onClick={() => router.push(`/report-issue?itemId=${asset.id}&reporterType=public`)} />
    </ScreenShell>
  );
}
