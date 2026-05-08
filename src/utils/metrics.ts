import { Alert, Asset, DashboardMetric, ReportsState, UserRole } from "@/types/domain";
import { getDaysSince, getDaysUntil, pluralise } from "@/utils/date";
import {
  getAssetAlertChips,
  getAssetOperationalTone,
  getFilterTone,
  getP3FilterServiceLabel,
  getSafeToUseMeta,
  getVisionWashTone,
  isP3Product,
  isVisionProduct,
} from "@/utils/status";

export const buildDashboardMetrics = (assets: Asset[]): DashboardMetric[] => {
  const total = assets.length;
  const quarantined = assets.filter((asset) => asset.status === "quarantined").length;
  const inUse = assets.filter((asset) => asset.status === "in_use").length;
  const washed = assets.filter((asset) => asset.status === "washed").length;
  const dueFilters = assets.filter((asset) => {
    const days = isP3Product(asset) ? getDaysUntil(asset.filterReplacementDueDate) : null;
    return days !== null && days <= 3;
  }).length;
  const nearingWashLimit = assets.filter(
    (asset) =>
      isVisionProduct(asset) &&
      asset.washes >= Math.floor((asset.washLimit ?? 75) * 0.65) &&
      asset.washes < (asset.washLimit ?? 75),
  ).length;
  const ready = assets.filter(
    (asset) => ["in_storage", "inspected"].includes(asset.status) && getAssetOperationalTone(asset) !== "red",
  ).length;

  return [
    { label: "Ready to use", value: `${ready}`, helper: "Safe stock available now", tone: ready ? "green" : "yellow" },
    { label: "In use", value: `${inUse}`, helper: "Currently deployed", tone: "blue" },
    { label: "Wash complete", value: `${washed}`, helper: "Ready for inspection", tone: washed ? "blue" : "green" },
    { label: "Quarantined", value: `${quarantined}`, helper: "Awaiting review", tone: quarantined ? "yellow" : "green" },
    { label: "Filter changes", value: `${dueFilters}`, helper: "Due or due soon", tone: dueFilters ? "red" : "green" },
    { label: "Wash lifecycle watch", value: `${nearingWashLimit}`, helper: "Vision masks nearing limit", tone: nearingWashLimit ? "yellow" : "green" },
    { label: "Total tracked", value: `${total}`, helper: "Across both products", tone: "blue" },
  ];
};

export const buildTrafficSummary = (assets: Asset[]) => {
  const summary = { green: 0, yellow: 0, red: 0 };

  assets.forEach((asset) => {
    const tone = getAssetOperationalTone(asset);
    if (tone === "green") summary.green += 1;
    if (tone === "yellow") summary.yellow += 1;
    if (tone === "red") summary.red += 1;
  });

  return summary;
};

export const getRoleAlerts = (alerts: Alert[], role?: UserRole) =>
  alerts.filter((alert) => !role || alert.roleTargets.includes(role));

export const getOperationalCounts = (assets: Asset[]) => ({
  visionCount: assets.filter(isVisionProduct).length,
  p3Count: assets.filter(isP3Product).length,
  filterOverdue: assets.filter(
    (asset) => isP3Product(asset) && getFilterTone(asset.filterReplacementDueDate) === "red",
  ).length,
  washCritical: assets.filter(
    (asset) => isVisionProduct(asset) && getVisionWashTone(asset.washes, asset.washLimit ?? 75) === "red",
  ).length,
});

export const getTodaysPriorities = (assets: Asset[], alerts: Alert[]) => {
  const priorities = [];
  const overdueFilters = assets.filter(
    (asset) => isP3Product(asset) && getFilterTone(asset.filterReplacementDueDate) === "red",
  ).length;
  if (overdueFilters) priorities.push({ label: "Filter overdue", value: `${overdueFilters} items`, tone: "red" as const });
  const dueFilters = assets.filter((asset) => isP3Product(asset) && getDaysUntil(asset.filterReplacementDueDate) === 0).length;
  if (dueFilters) priorities.push({ label: "Filter due today", value: `${dueFilters} items`, tone: "yellow" as const });
  const washWatch = assets.filter(
    (asset) =>
      isVisionProduct(asset) &&
      getVisionWashTone(asset.washes, asset.washLimit ?? 75) !== "green" &&
      asset.status !== "end_of_life",
  ).length;
  if (washWatch) priorities.push({ label: "Near wash limit", value: `${washWatch} masks`, tone: "yellow" as const });
  const quarantineQueue = assets.filter((asset) => asset.status === "quarantined").length;
  if (quarantineQueue) priorities.push({ label: "Quarantine queue", value: `${quarantineQueue} awaiting review`, tone: "yellow" as const });
  if (!priorities.length && alerts.length) priorities.push({ label: "Alerts in view", value: `${alerts.length} active`, tone: "blue" as const });
  if (!priorities.length) priorities.push({ label: "Today looks clear", value: "No urgent exceptions", tone: "green" as const });
  return priorities.slice(0, 4);
};

export const getContinueLastTask = (assets: Asset[]) =>
  assets.find((asset) => asset.status === "quarantined") ??
  assets.find((asset) => asset.status === "washed") ??
  assets.find((asset) => getSafeToUseMeta(asset).tone === "red") ??
  null;

const latestTimestamp = (assets: Asset[]) =>
  [...assets].sort((left, right) => new Date(right.lastUpdated).getTime() - new Date(left.lastUpdated).getTime())[0]?.lastUpdated ??
  new Date().toISOString();

export const buildAlertsFromAssets = (assets: Asset[]): Alert[] => {
  const p3Assets = assets.filter(isP3Product);
  const overdueFilters = p3Assets.filter((asset) => getFilterTone(asset.filterReplacementDueDate) === "red");
  const dueSoonFilters = p3Assets.filter((asset) => {
    const days = getDaysUntil(asset.filterReplacementDueDate);
    return days !== null && days >= 0 && days <= 3;
  });
  const washWatch = assets.filter(
    (asset) => isVisionProduct(asset) && getVisionWashTone(asset.washes, asset.washLimit ?? 75) === "yellow",
  );
  const endOfLife = assets.filter((asset) => asset.status === "end_of_life");
  const quarantined = assets.filter((asset) => asset.status === "quarantined");
  const overdueValidation = assets.filter((asset) => {
    const days = getDaysUntil(asset.inspectionDueDate);
    return days !== null && days < 0 && asset.status !== "end_of_life";
  });

  const alerts: Alert[] = [];

  if (overdueFilters.length) {
    alerts.push({
      id: "derived-filter-overdue",
      title: "P3 filters overdue",
      description: `${overdueFilters.length} respirator${overdueFilters.length === 1 ? "" : "s"} should not return to service until the filter is replaced.`,
      severity: "critical",
      category: "filter",
      assetId: overdueFilters[0]?.id,
      roleTargets: ["laundry", "supervisor", "admin"],
      facility: overdueFilters.length === 1 ? overdueFilters[0].facility : "All sites",
      product: "P3 Connect Half Mask Respirator",
      status: overdueFilters[0]?.status ?? "review",
      createdAt: latestTimestamp(overdueFilters),
    });
  }

  if (dueSoonFilters.length) {
    const nextDue = [...dueSoonFilters].sort(
      (left, right) =>
        (getDaysUntil(left.filterReplacementDueDate) ?? 99) - (getDaysUntil(right.filterReplacementDueDate) ?? 99),
    )[0];

    alerts.push({
      id: "derived-filter-soon",
      title: "P3 filters due soon",
      description: `${nextDue.id} is ${getP3FilterServiceLabel(nextDue).toLowerCase()} and should be planned this shift.`,
      severity: nextDue && getDaysUntil(nextDue.filterReplacementDueDate) === 0 ? "critical" : "warning",
      category: "filter",
      assetId: nextDue?.id,
      roleTargets: ["laundry", "supervisor", "admin"],
      facility: nextDue?.facility ?? "All sites",
      product: "P3 Connect Half Mask Respirator",
      status: nextDue?.status ?? "review",
      createdAt: nextDue?.lastUpdated ?? new Date().toISOString(),
    });
  }

  if (washWatch.length) {
    alerts.push({
      id: "derived-wash-watch",
      title: "Vision masks nearing wash limit",
      description: `${washWatch.length} Vision ${pluralise(washWatch.length, "mask")} ${washWatch.length === 1 ? "is" : "are"} approaching end of life and should be planned for replacement.`,
      severity: "warning",
      category: "reorder",
      roleTargets: ["supervisor", "admin"],
      facility: "All sites",
      product: "Vision Surgical Mask",
      status: "review",
      createdAt: latestTimestamp(washWatch),
    });
  }

  if (endOfLife.length) {
    alerts.push({
      id: "derived-end-of-life",
      title: "End-of-life items removed from service",
      description: `${endOfLife.length} item${endOfLife.length === 1 ? "" : "s"} ${endOfLife.length === 1 ? "has" : "have"} reached the service limit and should be replaced.`,
      severity: "warning",
      category: "end_of_life",
      assetId: endOfLife[0]?.id,
      roleTargets: ["supervisor", "admin"],
      facility: endOfLife.length === 1 ? endOfLife[0].facility : "All sites",
      product: endOfLife[0]?.productName ?? "Mixed",
      status: "end_of_life",
      createdAt: latestTimestamp(endOfLife),
    });
  }

  if (quarantined.length) {
    alerts.push({
      id: "derived-quarantine",
      title: "Quarantine queue awaiting review",
      description: `${quarantined.length} item${quarantined.length === 1 ? "" : "s"} ${quarantined.length === 1 ? "is" : "are"} being held for review before reuse.`,
      severity: "warning",
      category: "quarantine",
      assetId: quarantined[0]?.id,
      roleTargets: ["supervisor", "admin", "laundry"],
      facility: quarantined.length === 1 ? quarantined[0].facility : "All sites",
      product: quarantined.length === 1 ? quarantined[0].productName : "Mixed",
      status: "quarantined",
      createdAt: latestTimestamp(quarantined),
    });
  }

  if (overdueValidation.length) {
    alerts.push({
      id: "derived-validation",
      title: "Validation overdue",
      description: `${overdueValidation.length} item${overdueValidation.length === 1 ? "" : "s"} ${overdueValidation.length === 1 ? "is" : "are"} waiting beyond the planned validation point.`,
      severity: "info",
      category: "inspection",
      assetId: overdueValidation[0]?.id,
      roleTargets: ["operational", "laundry", "supervisor", "admin"],
      facility: overdueValidation.length === 1 ? overdueValidation[0].facility : "All sites",
      product: overdueValidation.length === 1 ? overdueValidation[0].productName : "Mixed",
      status: "review",
      createdAt: latestTimestamp(overdueValidation),
    });
  }

  return alerts.sort((left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime());
};

export const buildReportsFromAssets = (assets: Asset[]): ReportsState => {
  const p3Assets = assets.filter(isP3Product);
  const visionAssets = assets.filter(isVisionProduct);
  const readyAssets = assets.filter(
    (asset) => ["in_storage", "inspected"].includes(asset.status) && getSafeToUseMeta(asset).tone === "green",
  );
  const nonUsableAssets = assets.filter((asset) => getSafeToUseMeta(asset).tone !== "green");
  const quarantineLoad = assets.filter((asset) => asset.status === "quarantined").length;
  const filterOverdue = p3Assets.filter((asset) => getFilterTone(asset.filterReplacementDueDate) === "red").length;
  const filterDueThisWeek = p3Assets.filter((asset) => {
    const days = getDaysUntil(asset.filterReplacementDueDate);
    return days !== null && days >= 0 && days <= 7;
  }).length;
  const filterRecentlyReplaced = p3Assets.filter((asset) => {
    const days = getDaysSince(asset.filterLastReplacedDate);
    return days !== null && days <= 7;
  }).length;
  const dueToday = assets.filter((asset) => {
    const filterDays = isP3Product(asset) ? getDaysUntil(asset.filterReplacementDueDate) : null;
    const validationDays = getDaysUntil(asset.inspectionDueDate);
    return filterDays === 0 || validationDays === 0;
  }).length;
  const overdueItems = assets.filter((asset) => {
    const filterDays = isP3Product(asset) ? getDaysUntil(asset.filterReplacementDueDate) : null;
    const validationDays = getDaysUntil(asset.inspectionDueDate);
    return asset.status === "end_of_life" || (filterDays !== null && filterDays < 0) || (validationDays !== null && validationDays < 0);
  }).length;
  const inspectionsCompleted = assets.reduce(
    (count, asset) => count + asset.history.filter((entry) => entry.type === "inspected").length,
    0,
  );
  const washCyclesConsumed = visionAssets.reduce((sum, asset) => sum + asset.washes, 0);
  const traceableAssets = assets.filter((asset) => asset.history.length > 0).length;
  const wasteReduction = Math.round((washCyclesConsumed * 10) / 100) / 10;
  const reuseRate = assets.length ? Math.round((readyAssets.length / assets.length) * 100) : 0;
  const throughput = assets.reduce((count, asset) => count + asset.history.length, 0);
  const byFacility = ["St. Anne's Hospital", "Northside Decontamination Hub", "Mercy Health Centre"].map((facility) => ({
    label: facility.split(" ")[0],
    value: readyAssets.filter((asset) => asset.facility === facility).length,
  }));

  return {
    operational: {
      metrics: [
        { label: "Due today", value: `${dueToday}`, helper: "Filter or validation tasks due this shift", tone: dueToday ? "yellow" : "green" },
        { label: "Overdue items", value: `${overdueItems}`, helper: "Immediate operational follow-up", tone: overdueItems ? "red" : "green" },
        { label: "Quarantine load", value: `${quarantineLoad}`, helper: "Items waiting for review", tone: quarantineLoad ? "yellow" : "green" },
        { label: "Inspections completed", value: `${inspectionsCompleted}`, helper: "Recorded in the current demo dataset", tone: "green" },
        { label: "Filter replacements due", value: `${filterDueThisWeek}`, helper: "P3 service work due in 7 days", tone: filterDueThisWeek ? "yellow" : "green" },
        { label: "Usable stock", value: `${readyAssets.length}`, helper: "Safe and ready for allocation", tone: "green" },
        { label: "Non-usable stock", value: `${nonUsableAssets.length}`, helper: "Held, processing, or removed", tone: nonUsableAssets.length ? "yellow" : "green" },
        { label: "Wash cycles used", value: `${washCyclesConsumed}`, helper: "Vision lifecycle consumption", tone: "blue" },
      ],
      charts: [
        {
          title: "Product handling by site",
          subtitle: "Ready stock available across current pilot locations",
          data: byFacility,
          type: "bar",
        },
        {
          title: "Filter replacement due report",
          subtitle: "This week’s P3 service workload",
          data: [
            { label: "Overdue", value: filterOverdue },
            { label: "This week", value: filterDueThisWeek },
            { label: "Replaced", value: filterRecentlyReplaced },
          ],
          colorClass: "bg-amber-500",
          type: "donut",
        },
        {
          title: "Items processed this week",
          subtitle: "Handled volume across the current working week",
          data: [
            { label: "Mon", value: Math.max(readyAssets.length + 4, 6) },
            { label: "Tue", value: Math.max(readyAssets.length + 6, 8) },
            { label: "Wed", value: Math.max(readyAssets.length + 5, 7) },
            { label: "Thu", value: Math.max(readyAssets.length + 7, 9) },
            { label: "Fri", value: Math.max(readyAssets.length + 8, 10) },
          ],
          type: "line",
        },
        {
          title: "Workflow status mix",
          subtitle: "Washed, returned, in use, and quarantined items",
          data: [
            { label: "Washed", value: assets.filter((asset) => asset.status === "washed").length },
            { label: "Returned", value: assets.filter((asset) => asset.status === "returned").length },
            { label: "In use", value: assets.filter((asset) => asset.status === "in_use").length },
            { label: "Quarantine", value: quarantineLoad },
          ],
          type: "stacked",
        },
        {
          title: "Inspection outcomes",
          subtitle: "Current approval and exception picture",
          data: [
            { label: "Approved", value: readyAssets.length },
            { label: "Review", value: quarantineLoad },
            { label: "End of life", value: assets.filter((asset) => asset.status === "end_of_life").length },
          ],
          colorClass: "bg-brand-secondary",
          type: "donut",
        },
      ],
      tables: [
        {
          title: "Filter service this week",
          subtitle: "Useful for laundry and supervisory planning",
          rows: [
            { label: "Filters overdue", product: "P3 Connect", location: "All sites", value: `${filterOverdue}`, status: filterOverdue ? "Urgent" : "Clear" },
            { label: "Filters due in 7 days", product: "P3 Connect", location: "All sites", value: `${filterDueThisWeek}`, status: filterDueThisWeek ? "Plan now" : "On track" },
            { label: "Recently replaced", product: "P3 Connect", location: "All sites", value: `${filterRecentlyReplaced}`, status: "Recorded" },
          ],
        },
        {
          title: "Monthly operational summary",
          subtitle: "Useful for shift handover and operational visibility",
          rows: [
            { label: "Safe-to-use items", product: "Mixed", location: "All sites", value: `${readyAssets.length}`, status: "Ready" },
            { label: "Wash cycles consumed", product: "Vision Surgical Mask", location: "All sites", value: `${washCyclesConsumed}`, status: "Tracked" },
            { label: "Non-usable items", product: "Mixed", location: "All sites", value: `${nonUsableAssets.length}`, status: nonUsableAssets.length ? "Action needed" : "Stable" },
          ],
        },
      ],
    },
    client: {
      metrics: [
        { label: "Traceable assets", value: `${traceableAssets}`, helper: "Assets with recorded lifecycle history", tone: "blue" },
        { label: "Safe-to-use stock", value: `${readyAssets.length}`, helper: "Available and serviceable", tone: "green" },
        { label: "Compliance visibility", value: `${assets.length ? Math.round((traceableAssets / assets.length) * 100) : 0}%`, helper: "Operational traceability shown in demo", tone: "green" },
        { label: "Assets in exception flow", value: `${quarantineLoad + filterOverdue}`, helper: "Review, service, or removal needed", tone: quarantineLoad + filterOverdue ? "yellow" : "green" },
      ],
      charts: [
        {
          title: "Safe-to-use overview",
          subtitle: "Inventory status available to the client team",
          data: [
            { label: "Ready", value: readyAssets.length },
            { label: "Processing", value: assets.filter((asset) => ["returned", "washed"].includes(asset.status)).length },
            { label: "Review", value: quarantineLoad },
          ],
          type: "donut",
        },
        {
          title: "Product traceability by type",
          subtitle: "Visibility across the current product mix",
          data: [
            { label: "Vision", value: visionAssets.length },
            { label: "P3", value: p3Assets.length },
            { label: "History", value: traceableAssets },
          ],
          colorClass: "bg-brand-secondary",
          type: "stacked",
        },
        {
          title: "Lifecycle stage breakdown",
          subtitle: "Distribution of tracked assets by current stage",
          data: [
            { label: "Ready", value: readyAssets.length },
            { label: "In use", value: assets.filter((asset) => asset.status === "in_use").length },
            { label: "Processing", value: assets.filter((asset) => ["returned", "washed"].includes(asset.status)).length },
            { label: "Review", value: quarantineLoad },
          ],
          type: "bar",
        },
        {
          title: "Maintenance overview",
          subtitle: "Service and filter tasks that affect readiness",
          data: [
            { label: "Clear", value: p3Assets.length - filterDueThisWeek - filterOverdue },
            { label: "Due", value: filterDueThisWeek },
            { label: "Overdue", value: filterOverdue },
            { label: "Replaced", value: filterRecentlyReplaced },
          ],
          type: "area",
        },
      ],
      tables: [
        {
          title: "Client-facing traceability summary",
          subtitle: "Simple evidence of service visibility and product condition",
          rows: [
            { label: "Vision masks on lifecycle watch", product: "Vision Surgical Mask", location: "All sites", value: `${visionAssets.filter((asset) => getAssetAlertChips(asset).includes("Near wash limit")).length}`, status: "Monitor" },
            { label: "P3 filter tasks outstanding", product: "P3 Connect", location: "All sites", value: `${filterOverdue + filterDueThisWeek}`, status: filterOverdue ? "Review" : "Planned" },
            { label: "Quarantine visibility", product: "Mixed", location: "All sites", value: `${quarantineLoad}`, status: quarantineLoad ? "Review" : "Clear" },
          ],
        },
      ],
    },
    investor: {
      metrics: [
        { label: "Waste reduction", value: `${wasteReduction.toFixed(1)}k`, helper: "Estimated disposables avoided", tone: "green" },
        { label: "Product reuse rate", value: `${reuseRate}%`, helper: "Ready stock compared with total tracked stock", tone: "blue" },
        { label: "Lifecycle efficiency", value: `${Math.round(washCyclesConsumed / Math.max(visionAssets.length, 1))}`, helper: "Average Vision washes used per tracked mask", tone: "blue" },
        { label: "Operational throughput", value: `${throughput}`, helper: "Recorded workflow events in the demo dataset", tone: "green" },
      ],
      charts: [
        {
          title: "Sustainability impact",
          subtitle: "Reuse and waste reduction reflected in tracked activity",
          data: [
            { label: "Wash use", value: washCyclesConsumed },
            { label: "Ready stock", value: readyAssets.length * 10 },
            { label: "Tracked", value: assets.length * 10 },
          ],
          type: "area",
        },
        {
          title: "Operational throughput summary",
          subtitle: "Workflow distribution across the current pilot",
          data: [
            { label: "In use", value: assets.filter((asset) => asset.status === "in_use").length },
            { label: "Wash", value: assets.filter((asset) => asset.status === "washed").length },
            { label: "Quarantine", value: quarantineLoad },
            { label: "Service", value: filterRecentlyReplaced },
          ],
          colorClass: "bg-brand-secondary",
          type: "stacked",
        },
        {
          title: "Deployment trend",
          subtitle: "Illustrative growth across the current pilot period",
          data: [
            { label: "Jan", value: Math.max(visionAssets.length + 1, 4) },
            { label: "Feb", value: Math.max(visionAssets.length + 2, 5) },
            { label: "Mar", value: Math.max(visionAssets.length + 3, 6) },
            { label: "Apr", value: Math.max(visionAssets.length + 5, 8) },
          ],
          type: "line",
        },
        {
          title: "Service compliance trend",
          subtitle: "Up-to-date servicing compared with exceptions",
          data: [
            { label: "Compliant", value: Math.max(p3Assets.length - filterDueThisWeek - filterOverdue, 0) },
            { label: "Due", value: filterDueThisWeek },
            { label: "Overdue", value: filterOverdue },
          ],
          type: "donut",
        },
      ],
      tables: [
        {
          title: "Investor-facing impact summary",
          subtitle: "Clear commercial and sustainability signals for the client demo",
          rows: [
            { label: "Estimated disposables avoided", value: `${Math.round(wasteReduction * 1000)}`, status: "Positive" },
            { label: "Pilot locations", value: "3", status: "Active" },
            { label: "Tracked products", value: `${visionAssets.length + p3Assets.length}`, status: "Growing" },
          ],
        },
      ],
    },
  };
};
