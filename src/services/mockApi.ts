import { mockActivities } from "@/mocks/activities";
import { mockAssets } from "@/mocks/assets";
import { mockRecentBatches } from "@/mocks/batches";
import { demoUsers } from "@/mocks/users";
import { Asset, IssueReport, User, UserRole } from "@/types/domain";
import { buildAlertsFromAssets, buildReportsFromAssets } from "@/utils/metrics";
import { getAssetAlertChips } from "@/utils/status";

const wait = (ms = 450) => new Promise((resolve) => setTimeout(resolve, ms));

const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value));

export const mockApi = {
  async bootstrap() {
    await wait(700);
    const assets = clone(mockAssets).map((asset) => ({ ...asset, alerts: getAssetAlertChips(asset) }));
    return {
      assets,
      alerts: buildAlertsFromAssets(assets),
      activities: clone(mockActivities),
      reports: buildReportsFromAssets(assets),
      recentScans: assets.filter((asset) => ["P3-024", "VISION-066", "P3-028"].includes(asset.id)),
      recentBatches: clone(mockRecentBatches),
    };
  },

  async login(role: UserRole) {
    await wait(250);
    return clone(demoUsers.find((user) => user.role === role) as User);
  },

  async scanAsset(code: string, assets: Asset[]) {
    await wait(350);
    return clone(
      assets.find(
        (asset) =>
          asset.code.toLowerCase() === code.toLowerCase() ||
          asset.id.toLowerCase() === code.toLowerCase(),
      ) ?? null,
    );
  },

  async submitIssue(report: Omit<IssueReport, "id" | "createdAt">) {
    await wait(500);
    return {
      id: `issue-${Date.now()}`,
      createdAt: new Date().toISOString(),
      ...report,
    } satisfies IssueReport;
  },
};
