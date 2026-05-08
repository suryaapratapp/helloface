"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { AlertBanner } from "@/components/AlertBanner";
import { EmptyState } from "@/components/EmptyState";
import { ScreenShell } from "@/components/ScreenShell";
import { SegmentedControl } from "@/components/SegmentedControl";
import { FACILITIES } from "@/constants/app";
import { useAssetStore } from "@/store/useAssetStore";
import { useSessionStore } from "@/store/useSessionStore";
import { getRoleAlerts } from "@/utils/metrics";

export default function AlertsPage() {
  const router = useRouter();
  const alerts = useAssetStore((state) => state.alerts);
  const user = useSessionStore((state) => state.user);
  const [urgency, setUrgency] = useState("all");
  const [facility, setFacility] = useState("all");
  const [product, setProduct] = useState("all");

  const filtered = useMemo(
    () =>
      getRoleAlerts(alerts, user?.role).filter((alert) => {
        const urgencyMatch = urgency === "all" || alert.severity === urgency;
        const facilityMatch = facility === "all" || alert.facility === facility;
        const productMatch =
          product === "all" ||
          alert.product.toLowerCase().includes(product === "vision" ? "vision" : "p3");
        return urgencyMatch && facilityMatch && productMatch;
      }),
    [alerts, facility, product, urgency, user?.role],
  );

  return (
    <ScreenShell title="Alerts centre" subtitle="Urgent filter, lifecycle, quarantine, inspection, and service issues.">
      <div className="grid gap-3 lg:grid-cols-3">
        <SegmentedControl
          options={[
            { label: "All", value: "all" },
            { label: "Critical", value: "critical" },
            { label: "Warning", value: "warning" },
            { label: "Info", value: "info" },
          ]}
          value={urgency}
          onChange={setUrgency}
        />
        <SegmentedControl
          options={[
            { label: "All products", value: "all" },
            { label: "Vision", value: "vision" },
            { label: "P3", value: "p3" },
          ]}
          value={product}
          onChange={setProduct}
        />
        <SegmentedControl
          options={[{ label: "All sites", value: "all" }, ...FACILITIES.map((item) => ({ label: item.split(" ")[0], value: item }))]}
          value={facility}
          onChange={setFacility}
        />
      </div>
      <div className="space-y-3">
        {filtered.length ? (
          filtered.map((alert) => (
            <AlertBanner
              key={alert.id}
              severity={alert.severity}
              title={alert.title}
              description={`${alert.description} • ${alert.facility}`}
              onClick={() => alert.assetId && router.push(`/item/${alert.assetId}`)}
            />
          ))
        ) : (
          <EmptyState title="No alerts in this view" description="Change the urgency, location, or product filter to broaden the result." />
        )}
      </div>
    </ScreenShell>
  );
}
