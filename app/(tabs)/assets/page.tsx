"use client";

import { QrCode, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { AssetRowCard } from "@/components/AssetRowCard";
import { EmptyState } from "@/components/EmptyState";
import { FormField } from "@/components/FormField";
import { HFButton } from "@/components/HFButton";
import { ScreenShell } from "@/components/ScreenShell";
import { SegmentedControl } from "@/components/SegmentedControl";
import { useAssetStore } from "@/store/useAssetStore";

export default function AssetsPage() {
  const router = useRouter();
  const assets = useAssetStore((state) => state.assets);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [product, setProduct] = useState("all");
  const [sortBy, setSortBy] = useState("urgent");

  const filteredAssets = useMemo(() => {
    const lowered = query.toLowerCase();

    return [...assets]
      .filter((asset) => {
        const matchesQuery =
          !query ||
          [asset.id, asset.code, asset.batchNumber, asset.productName, asset.location]
            .join(" ")
            .toLowerCase()
            .includes(lowered);

        const matchesStatus = status === "all" || asset.status === status;
        const matchesProduct = product === "all" || asset.productKey === product;
        return matchesQuery && matchesStatus && matchesProduct;
      })
      .sort((left, right) => {
        if (sortBy === "updated") {
          return new Date(right.lastUpdated).getTime() - new Date(left.lastUpdated).getTime();
        }
        if (sortBy === "inspection") {
          return new Date(right.lastInspectionDate).getTime() - new Date(left.lastInspectionDate).getTime();
        }
        return right.alerts?.length ?? 0 - (left.alerts?.length ?? 0);
      });
  }, [assets, product, query, sortBy, status]);

  return (
    <ScreenShell title="Assets" subtitle="Operationally rich item list with mixed-product lifecycle visibility.">
      <FormField
        label="Search item"
        value={query}
        onChange={setQuery}
        placeholder="Search by ID, batch, product, or location"
        icon={<Search className="h-4 w-4" />}
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <HFButton
          label="Scan QR to search"
          icon={<QrCode className="h-4 w-4" />}
          onClick={() => router.push("/scan?mode=search")}
        />
        <HFButton
          label="Clear search"
          variant="secondary"
          onClick={() => setQuery("")}
          disabled={!query}
        />
      </div>
      <div className="grid gap-3 lg:grid-cols-3">
        <SegmentedControl
          options={[
            { label: "All status", value: "all" },
            { label: "In use", value: "in_use" },
            { label: "Review", value: "quarantined" },
            { label: "EOL", value: "end_of_life" },
          ]}
          value={status}
          onChange={setStatus}
        />
        <SegmentedControl
          options={[
            { label: "All products", value: "all" },
            { label: "Vision", value: "vision_surgical_mask" },
            { label: "P3", value: "p3_connect_half_mask_respirator" },
          ]}
          value={product}
          onChange={setProduct}
        />
        <SegmentedControl
          options={[
            { label: "Urgent", value: "urgent" },
            { label: "Updated", value: "updated" },
            { label: "Inspect", value: "inspection" },
          ]}
          value={sortBy}
          onChange={setSortBy}
        />
      </div>
      <section className="space-y-3">
        <p className="text-sm font-semibold text-brand-text">Showing {filteredAssets.length} assets</p>
        {filteredAssets.length ? (
          filteredAssets.map((asset) => (
            <AssetRowCard key={asset.id} asset={asset} onClick={() => router.push(`/item/${asset.id}`)} />
          ))
        ) : (
          <EmptyState title="No items in this view" description="Try a different status, product, or search term." />
        )}
      </section>
    </ScreenShell>
  );
}
