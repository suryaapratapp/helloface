import { BatchRecord } from "@/types/domain";

export const mockRecentBatches: BatchRecord[] = [
  {
    id: "batch-001",
    action: "washed",
    itemIds: ["VISION-041", "P3-019", "VISION-053"],
    totalScanned: 4,
    successCount: 3,
    exceptionCount: 1,
    actor: "David Owusu",
    createdAt: "2026-04-14T07:10:00.000Z",
  },
  {
    id: "batch-002",
    action: "quarantined",
    itemIds: ["P3-028", "VISION-071"],
    totalScanned: 2,
    successCount: 2,
    exceptionCount: 0,
    actor: "Noah Patel",
    createdAt: "2026-04-14T05:48:00.000Z",
  },
];
