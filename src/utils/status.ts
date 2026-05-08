import { PRODUCT_CATALOG } from "@/constants/app";
import {
  Asset,
  AssetStatus,
  LifecycleTone,
  ProductDefinition,
  ProductKey,
  SuggestedAction,
} from "@/types/domain";
import { getDaysSince, getDaysUntil, pluralise } from "@/utils/date";

export const statusMeta: Record<
  AssetStatus,
  { label: string; description: string; tone: LifecycleTone }
> = {
  in_storage: {
    label: "In storage",
    description: "Clean and ready for allocation.",
    tone: "green",
  },
  in_use: {
    label: "In use",
    description: "Currently deployed for active use.",
    tone: "blue",
  },
  returned: {
    label: "Returned",
    description: "Back from use and waiting for next processing.",
    tone: "blue",
  },
  washed: {
    label: "Washed / cleaned",
    description: "Decontamination completed and ready for checks.",
    tone: "blue",
  },
  inspected: {
    label: "Inspected",
    description: "Safety checks completed.",
    tone: "green",
  },
  quarantined: {
    label: "Quarantined",
    description: "Held for review before it can return to service.",
    tone: "yellow",
  },
  end_of_life: {
    label: "End of life",
    description: "Remove from service permanently.",
    tone: "red",
  },
};

export const getProductDefinition = (key: ProductKey): ProductDefinition => PRODUCT_CATALOG[key];

export const isVisionProduct = (asset: Asset) => asset.productKey === "vision_surgical_mask";

export const isP3Product = (asset: Asset) => asset.productKey === "p3_connect_half_mask_respirator";

export const getVisionWashTone = (washes: number, washLimit = 75): LifecycleTone => {
  if (washes >= washLimit) return "red";
  if (washes >= Math.floor(washLimit * 0.85)) return "red";
  if (washes >= Math.floor(washLimit * 0.65)) return "yellow";
  return "green";
};

export const getFilterTone = (dueDate?: string): LifecycleTone => {
  const days = getDaysUntil(dueDate);
  if (days === null) return "blue";
  if (days < 0) return "red";
  if (days <= 3) return "yellow";
  return "green";
};

export const getAssetOperationalTone = (asset: Asset): LifecycleTone => {
  if (asset.status === "end_of_life") return "red";
  if (asset.status === "quarantined") return "yellow";
  if (isVisionProduct(asset)) return getVisionWashTone(asset.washes, asset.washLimit ?? 75);
  if (isP3Product(asset)) return getFilterTone(asset.filterReplacementDueDate);
  return "blue";
};

export const getAssetLifecycleLabel = (asset: Asset) => {
  if (asset.status === "end_of_life") return "End of life";
  if (isVisionProduct(asset)) {
    const limit = asset.washLimit ?? 75;
    if (asset.washes >= limit) return "Wash limit reached";
    if (asset.washes >= Math.floor(limit * 0.85)) return "Near wash limit";
    if (asset.washes >= Math.floor(limit * 0.65)) return "Lifecycle watch";
    return "Wash lifecycle OK";
  }
  const days = getDaysUntil(asset.filterReplacementDueDate);
  if (days === null) return "Filter date missing";
  if (days < 0) return "Filter overdue";
  if (days === 0) return "Filter due today";
  if (days <= 3) return "Filter due soon";
  return "Filter in date";
};

export const getSafeToUseMeta = (asset: Asset): { label: string; tone: LifecycleTone } => {
  if (asset.status === "end_of_life") return { label: "Not safe to use", tone: "red" };
  if (asset.status === "quarantined") return { label: "Review before use", tone: "yellow" };
  if (asset.status === "returned" || asset.status === "washed") return { label: "Processing", tone: "blue" };
  if (isP3Product(asset) && getFilterTone(asset.filterReplacementDueDate) === "red") {
    return { label: "Filter overdue", tone: "red" };
  }
  if (asset.status === "in_storage" || asset.status === "inspected") return { label: "Safe to use", tone: "green" };
  return { label: "In active use", tone: "blue" };
};

export const getP3FilterServiceLabel = (asset: Asset) => {
  const days = getDaysUntil(asset.filterReplacementDueDate);
  if (days === null) return "Replacement date missing";
  if (getDaysSince(asset.filterLastReplacedDate) === 0) return "Replaced today";
  if (days < 0) return `Overdue by ${Math.abs(days)} ${pluralise(Math.abs(days), "day")}`;
  if (days === 0) return "Due today";
  return `Due in ${days} ${pluralise(days, "day")}`;
};

export const getAssetOperationalLabel = (asset: Asset) => {
  if (isVisionProduct(asset)) {
    return `${asset.washes}/${asset.washLimit ?? 75} washes`;
  }
  return getP3FilterServiceLabel(asset);
};

export const getProductSpecificSummary = (asset: Asset) => {
  if (isVisionProduct(asset)) {
    return {
      title: "Wash lifecycle",
      primary: `${asset.washes}/${asset.washLimit ?? 75}`,
      secondary: getAssetLifecycleLabel(asset),
    };
  }

  return {
    title: "Filter service",
    primary: asset.filterReplacementDueDate ?? "Not set",
    secondary: getAssetLifecycleLabel(asset),
  };
};

export const getQuarantineUrgency = (asset: Asset): { label: string; tone: LifecycleTone } => {
  if (asset.status !== "quarantined") return { label: "Not in quarantine", tone: "blue" };
  if (isP3Product(asset) && getFilterTone(asset.filterReplacementDueDate) === "red") {
    return { label: "Urgent", tone: "red" };
  }
  if (isVisionProduct(asset) && getVisionWashTone(asset.washes, asset.washLimit ?? 75) === "red") {
    return { label: "Urgent", tone: "red" };
  }
  return { label: "Review today", tone: "yellow" };
};

export const getAssetAlertChips = (asset: Asset) => {
  const alerts: string[] = [];

  if (isVisionProduct(asset)) {
    const washTone = getVisionWashTone(asset.washes, asset.washLimit ?? 75);
    if (asset.status === "end_of_life" || washTone === "red") {
      alerts.push("Wash limit reached");
    } else if (washTone === "yellow") {
      alerts.push("Near wash limit");
    }
  }

  if (isP3Product(asset)) {
    const days = getDaysUntil(asset.filterReplacementDueDate);
    if (days === null) {
      alerts.push("Filter date missing");
    } else if (days < 0) {
      alerts.push("Filter overdue");
    } else if (days === 0) {
      alerts.push("Filter due today");
    } else if (days <= 7) {
      alerts.push(`Filter due in ${days} ${pluralise(days, "day")}`);
    }

    if (getDaysSince(asset.filterLastReplacedDate) === 0) {
      alerts.push("Replaced today");
    }
  }

  const inspectionDays = getDaysUntil(asset.inspectionDueDate);
  if (inspectionDays !== null && inspectionDays < 0 && asset.status !== "end_of_life") {
    alerts.push("Validation overdue");
  } else if (inspectionDays === 0 && asset.status !== "end_of_life" && asset.status !== "in_storage") {
    alerts.push("Validation due today");
  }

  if (asset.status === "returned") {
    alerts.push("Awaiting wash completion");
  }

  if (asset.status === "washed") {
    alerts.push("Inspection due this shift");
  }

  if (asset.status === "quarantined") {
    alerts.push("Supervisor review needed");
  }

  return [...new Set(alerts)].slice(0, 3);
};

export const getNextSuggestedAction = (asset: Asset): SuggestedAction | null => {
  if (asset.status === "end_of_life") {
    return {
      status: "end_of_life",
      label: "Mark end of life",
      description: "Remove this item from service permanently.",
      helperLabel: "Remove item permanently",
    };
  }

  if (isVisionProduct(asset) && asset.washes >= (asset.washLimit ?? 75)) {
    return {
      status: "end_of_life",
      label: "Mark end of life",
      description: "This Vision mask has reached its maximum wash limit.",
      helperLabel: "Remove item permanently",
    };
  }

  if (isP3Product(asset) && getFilterTone(asset.filterReplacementDueDate) === "red") {
    return {
      status: "quarantined",
      label: "Hold for filter service",
      description: "Filter replacement is overdue, so this respirator should not return to active use yet.",
      helperLabel: "Hold item for filter replacement",
    };
  }

  switch (asset.status) {
    case "in_use":
      return {
        status: "returned",
        label: "Mark as returned",
        description: "The item has come back from use.",
        helperLabel: "Item has come back from use",
      };
    case "returned":
      return {
        status: "washed",
        label: "Mark washed / cleaned",
        description: "Decontamination has been completed.",
        helperLabel: "Decontamination completed",
      };
    case "washed":
      return {
        status: "inspected",
        label: "Start inspection",
        description: "Begin the safety checks.",
        helperLabel: "Begin safety checks",
      };
    case "inspected":
      return {
        status: "in_storage",
        label: "Release from quarantine",
        description: "The approved item can go back into ready stock.",
        helperLabel: "Return approved item to use",
      };
    case "quarantined":
      return {
        status: "inspected",
        label: "Review for release",
        description: "Check whether it can safely return to service.",
        helperLabel: "Review before returning to use",
      };
    case "in_storage":
      return {
        status: "in_use",
        label: "Mark in use",
        description: "Allocate the item for active operational use.",
        helperLabel: "Allocate item to active use",
      };
    default:
      return null;
  }
};
