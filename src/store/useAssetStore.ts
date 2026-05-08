import { create } from "zustand";

import { PRODUCT_CATALOG } from "@/constants/app";
import { mockApi } from "@/services/mockApi";
import { useToastStore } from "@/store/useToastStore";
import { Activity, Alert, Asset, AssetStatus, BatchActionKey, BatchRecord, IssueReport, ReportsState } from "@/types/domain";
import { addDays } from "@/utils/date";
import { buildAlertsFromAssets, buildReportsFromAssets } from "@/utils/metrics";
import { getAssetAlertChips, getNextSuggestedAction, statusMeta } from "@/utils/status";
import { getBatchActionResultCopy, getBatchTargetStatus } from "@/utils/batch";

interface AssetState {
  assets: Asset[];
  alerts: Alert[];
  activities: Activity[];
  issueReports: IssueReport[];
  reports: ReportsState;
  bootstrapping: boolean;
  initialized: boolean;
  recentScans: Asset[];
  recentBatches: BatchRecord[];
  bootstrap: () => Promise<void>;
  scanAsset: (code: string) => Promise<Asset | null>;
  updateAssetStatus: (params: {
    assetId: string;
    status: AssetStatus;
    actor: string;
    note?: string;
  }) => void;
  replaceFilter: (params: {
    assetId: string;
    replacedAt: string;
    actor: string;
    note?: string;
  }) => void;
  applyBatchAction: (params: {
    action: BatchActionKey;
    assetIds: string[];
    actor: string;
    note?: string;
    exceptionCount?: number;
  }) => {
    successCount: number;
    batchId: string;
  };
  submitIssue: (report: Omit<IssueReport, "id" | "createdAt">) => Promise<IssueReport>;
}

export const useAssetStore = create<AssetState>((set, get) => ({
  assets: [],
  alerts: [],
  activities: [],
  issueReports: [],
  reports: {
    operational: { metrics: [], charts: [], tables: [] },
    client: { metrics: [], charts: [], tables: [] },
    investor: { metrics: [], charts: [], tables: [] },
  },
  bootstrapping: false,
  initialized: false,
  recentScans: [],
  recentBatches: [],
  bootstrap: async () => {
    if (get().initialized || get().bootstrapping) return;
    set({ bootstrapping: true });
    const data = await mockApi.bootstrap();
    set({
      assets: data.assets,
      alerts: data.alerts,
      activities: data.activities,
      reports: data.reports,
      recentScans: data.recentScans ?? [],
      recentBatches: data.recentBatches ?? [],
      bootstrapping: false,
      initialized: true,
    });
  },
  scanAsset: async (code) => {
    const result = await mockApi.scanAsset(code, get().assets);
    if (!result) return null;

    const activity: Activity = {
      id: `scan-${Date.now()}`,
      title: `${result.id} scanned`,
      description: `Scanned at ${result.location}. ${
        getNextSuggestedAction(result)?.helperLabel ?? "Review next action"
      }.`,
      timestamp: new Date().toISOString(),
      actor: "System",
      assetId: result.id,
      kind: "scan",
    };

    set((state) => ({
      recentScans: [result, ...state.recentScans.filter((asset) => asset.id !== result.id)].slice(
        0,
        5,
      ),
      activities: [activity, ...state.activities].slice(0, 12),
    }));
    return result;
  },
  updateAssetStatus: ({ assetId, status, actor, note }) => {
    const now = new Date().toISOString();
    const toast = useToastStore.getState().showToast;

    set((state) => {
      const assets = state.assets.map((asset) => {
        if (asset.id !== assetId) return asset;
        const updatedAsset: Asset = {
          ...asset,
          status,
          lastUpdated: now,
          history: [
            {
              id: `${asset.id}-${Date.now()}`,
              type: status,
              title: statusMeta[status].label,
              description: note || statusMeta[status].description,
              actor,
              timestamp: now,
              note,
            },
            ...asset.history,
          ],
        };
        return {
          ...updatedAsset,
          alerts: getAssetAlertChips(updatedAsset),
        };
      });

      const updated = assets.find((asset) => asset.id === assetId);
      const nextActivity: Activity | null = updated
        ? {
            id: `activity-${Date.now()}`,
            title: `${updated.id} ${statusMeta[status].label.toLowerCase()}`,
            description: note || statusMeta[status].description,
            timestamp: now,
            actor,
            assetId,
            kind:
              status === "quarantined"
                ? "quarantine"
                : status === "washed"
                  ? "wash"
                  : status === "inspected"
                    ? "inspection"
                    : status === "end_of_life"
                      ? "alert"
                    : "scan",
          }
        : null;

      const activities: Activity[] = nextActivity
        ? [nextActivity, ...state.activities].slice(0, 12)
        : state.activities;

      const alerts = buildAlertsFromAssets(assets);
      const reports = buildReportsFromAssets(assets);

      return {
        assets,
        alerts,
        activities,
        reports,
      };
    });

    toast({
      title: "Asset updated",
      message: `${assetId} moved to ${statusMeta[status].label.toLowerCase()}.`,
      tone: status === "end_of_life" ? "warning" : "success",
    });
  },
  replaceFilter: ({ assetId, replacedAt, actor, note }) => {
    const now = new Date().toISOString();
    const toast = useToastStore.getState().showToast;

    set((state) => {
      const assets = state.assets.map((asset) => {
        if (asset.id !== assetId) return asset;

        const dueDate = addDays(replacedAt, PRODUCT_CATALOG[asset.productKey].filterReplacementIntervalDays ?? 30);
        const pendingChecks = asset.pendingChecks?.filter((check) => check !== "filterCondition");

        const updatedAsset: Asset = {
          ...asset,
          filterLastReplacedDate: replacedAt,
          filterReplacementDueDate: dueDate,
          lastUpdated: now,
          pendingChecks,
          quarantineReason:
            asset.status === "quarantined" && asset.quarantineReason?.toLowerCase().includes("filter")
              ? "Awaiting release decision after filter replacement."
              : asset.quarantineReason,
          history: [
            {
              id: `${asset.id}-filter-${Date.now()}`,
              type: "filter_replaced",
              title: "Filter replaced",
              description: note || "Filter replacement recorded in the service workflow.",
              actor,
              timestamp: now,
              note,
            },
            ...asset.history,
          ],
        };

        return {
          ...updatedAsset,
          alerts: getAssetAlertChips(updatedAsset),
        };
      });

      const activities: Activity[] = [
        {
          id: `filter-${Date.now()}`,
          title: `${assetId} filter replaced`,
          description: note || "Filter replacement recorded and the next due date recalculated.",
          timestamp: now,
          actor,
          assetId,
          kind: "filter",
        } satisfies Activity,
        ...state.activities,
      ].slice(0, 12);

      const alerts = buildAlertsFromAssets(assets);
      const reports = buildReportsFromAssets(assets);

      return {
        assets,
        alerts,
        activities,
        reports,
      };
    });

    toast({
      title: "Filter replacement saved",
      message: `${assetId} now has an updated filter service date.`,
      tone: "success",
    });
  },
  applyBatchAction: ({ action, assetIds, actor, note, exceptionCount = 0 }) => {
    const now = new Date().toISOString();
    const toast = useToastStore.getState().showToast;
    const targetStatus = getBatchTargetStatus(action);
    const batchId = `batch-${Date.now()}`;

    set((state) => {
      const targetSet = new Set(assetIds);
      const assets = state.assets.map((asset) => {
        if (!targetSet.has(asset.id)) return asset;

        const updatedAsset: Asset = {
          ...asset,
          status: targetStatus,
          lastUpdated: now,
          history: [
            {
              id: `${asset.id}-batch-${Date.now()}`,
              type: targetStatus,
              title: action === "inspection" ? "Inspection completed" : statusMeta[targetStatus].label,
              description:
                note ||
                (action === "inspection"
                  ? "Inspection recorded through the batch workflow."
                  : statusMeta[targetStatus].description),
              actor,
              timestamp: now,
              note,
            },
            ...asset.history,
          ],
        };

        return {
          ...updatedAsset,
          alerts: getAssetAlertChips(updatedAsset),
        };
      });

      const successCount = assetIds.length;
      const batchActivity: Activity = {
        id: `batch-activity-${Date.now()}`,
        title: getBatchActionResultCopy(action, successCount),
        description:
          exceptionCount > 0
            ? `${successCount} updated successfully, ${exceptionCount} require review.`
            : `${successCount} updated successfully in the batch workflow.`,
        timestamp: now,
        actor,
        kind:
          action === "inspection"
            ? "inspection"
            : action === "washed"
              ? "wash"
              : action === "quarantined"
                ? "quarantine"
                : "service",
      };

      const recentBatches: BatchRecord[] = [
        {
          id: batchId,
          action,
          itemIds: assetIds,
          totalScanned: successCount + exceptionCount,
          successCount,
          exceptionCount,
          actor,
          createdAt: now,
        },
        ...state.recentBatches,
      ].slice(0, 5);

      return {
        assets,
        alerts: buildAlertsFromAssets(assets),
        activities: [batchActivity, ...state.activities].slice(0, 12),
        reports: buildReportsFromAssets(assets),
        recentBatches,
      };
    });

    toast({
      title: "Batch updated",
      message:
        exceptionCount > 0
          ? `${assetIds.length} items updated, ${exceptionCount} need review.`
          : `${assetIds.length} items updated successfully.`,
      tone: exceptionCount > 0 ? "warning" : "success",
    });

    return {
      successCount: assetIds.length,
      batchId,
    };
  },
  submitIssue: async (report) => {
    const created = await mockApi.submitIssue(report);
    set((state) => ({
      issueReports: [created, ...state.issueReports],
      activities: [
        {
          id: `issue-activity-${Date.now()}`,
          title: "Issue report submitted",
          description: created.description,
          timestamp: created.createdAt,
          actor: created.reporterType === "public" ? "Public user" : "Staff",
          assetId: created.itemId,
          kind: "issue",
        } satisfies Activity,
        ...state.activities,
      ].slice(0, 12),
    }));
    useToastStore.getState().showToast({
      title: "Report received",
      message: "The issue has been logged for follow-up.",
      tone: "success",
    });
    return created;
  },
}));
