import { Boxes, ClipboardCheck, RotateCcw, ScanLine, ShieldAlert, SprayCan, Undo2 } from "lucide-react";

import { Asset, BatchActionKey } from "@/types/domain";
import { getFilterTone, getSafeToUseMeta, isP3Product } from "@/utils/status";

export const batchActionMeta: Record<
  BatchActionKey,
  {
    label: string;
    shortLabel: string;
    helper: string;
    icon: typeof ScanLine;
  }
> = {
  inspection: {
    label: "Start inspection",
    shortLabel: "Inspection",
    helper: "Review selected items before recording inspection completion.",
    icon: ClipboardCheck,
  },
  washed: {
    label: "Mark washed / cleaned",
    shortLabel: "Washed",
    helper: "Confirm decontamination for the selected batch.",
    icon: SprayCan,
  },
  returned: {
    label: "Mark as returned",
    shortLabel: "Returned",
    helper: "Record that the selected items have come back from use.",
    icon: Undo2,
  },
  in_use: {
    label: "Mark in use",
    shortLabel: "In use",
    helper: "Allocate approved items back into active use.",
    icon: RotateCcw,
  },
  quarantined: {
    label: "Quarantine",
    shortLabel: "Quarantine",
    helper: "Hold selected items for controlled review.",
    icon: ShieldAlert,
  },
};

export const batchActionOrder: BatchActionKey[] = [
  "inspection",
  "washed",
  "returned",
  "in_use",
  "quarantined",
];

export const getBatchException = (asset: Asset, action: BatchActionKey): string | null => {
  if (asset.status === "end_of_life") return "Item is already end of life";

  if (action === "inspection") {
    if (!["washed", "returned", "quarantined"].includes(asset.status)) {
      return "Item is not ready for inspection";
    }
    if (isP3Product(asset) && getFilterTone(asset.filterReplacementDueDate) === "red") {
      return "Filter replacement is required first";
    }
    return null;
  }

  if (action === "washed") {
    if (asset.status !== "returned") return "Only returned items can be marked washed";
    return null;
  }

  if (action === "returned") {
    if (asset.status !== "in_use") return "Only items in use can be marked returned";
    return null;
  }

  if (action === "in_use") {
    if (!["in_storage", "inspected"].includes(asset.status)) return "Item is not available for use";
    if (getSafeToUseMeta(asset).tone !== "green") return "Item is not currently safe to use";
    if (isP3Product(asset) && getFilterTone(asset.filterReplacementDueDate) !== "green") {
      return "Filter service must be up to date";
    }
    return null;
  }

  if (action === "quarantined") {
    if (asset.status === "quarantined") return "Item is already in quarantine";
    return null;
  }

  return null;
};

export const getBatchTargetStatus = (action: BatchActionKey) => {
  switch (action) {
    case "inspection":
      return "inspected" as const;
    case "washed":
      return "washed" as const;
    case "returned":
      return "returned" as const;
    case "in_use":
      return "in_use" as const;
    case "quarantined":
      return "quarantined" as const;
  }
};

export const getBatchActionResultCopy = (action: BatchActionKey, count: number) => {
  if (action === "inspection") return `${count} item${count === 1 ? "" : "s"} inspection completed`;
  if (action === "washed") return `${count} item${count === 1 ? "" : "s"} marked washed / cleaned`;
  if (action === "returned") return `${count} item${count === 1 ? "" : "s"} marked returned`;
  if (action === "in_use") return `${count} item${count === 1 ? "" : "s"} marked in use`;
  return `${count} item${count === 1 ? "" : "s"} moved to quarantine`;
};

export const getBatchActionEmptyState = (action: BatchActionKey) => {
  if (action === "inspection") return "Scan or enter QR codes to build an inspection batch.";
  if (action === "washed") return "Scan or enter QR codes to confirm washed / cleaned items.";
  if (action === "returned") return "Scan or enter QR codes for items that have come back from use.";
  if (action === "in_use") return "Scan or enter QR codes to confirm the items going back into use.";
  return "Scan or enter QR codes for items that need to be held for review.";
};

export const batchEntryModes = [
  { label: "Scan QR", value: "scan", icon: ScanLine },
  { label: "Enter QR code", value: "manual", icon: Boxes },
] as const;
