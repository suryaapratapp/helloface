export type UserRole = "admin" | "supervisor" | "operational" | "laundry";

export type BatchActionKey = "inspection" | "washed" | "returned" | "in_use" | "quarantined";

export type AssetStatus =
  | "in_storage"
  | "in_use"
  | "returned"
  | "washed"
  | "inspected"
  | "quarantined"
  | "end_of_life";

export type LifecycleTone = "green" | "yellow" | "red" | "blue";

export type AlertSeverity = "critical" | "warning" | "info";

export type ProductKey = "vision_surgical_mask" | "p3_connect_half_mask_respirator";

export type ProductType = "reusable_surgical_mask" | "respirator";

export type QuarantineCheckKey =
  | "sealIntegrity"
  | "strapElasticity"
  | "filterCondition"
  | "visibility";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  facility: string;
  avatarInitials: string;
}

export interface ProductDefinition {
  key: ProductKey;
  name: string;
  shortName: string;
  type: ProductType;
  imageSrc: string;
  description: string;
  lifecycleType: "wash_limit" | "filter_service";
  washLimit?: number;
  filterReplacementIntervalDays?: number;
}

export interface LifecycleEvent {
  id: string;
  type:
    | AssetStatus
    | "issue_reported"
    | "reorder_warning"
    | "scan"
    | "filter_due"
    | "filter_replaced"
    | "service_ready";
  title: string;
  description: string;
  actor: string;
  timestamp: string;
  note?: string;
}

export interface Asset {
  id: string;
  code: string;
  productKey: ProductKey;
  productName: string;
  productType: ProductType;
  batchNumber: string;
  location: string;
  facility: string;
  washes: number;
  washLimit?: number;
  lastInspectionDate: string;
  inspectionDueDate?: string;
  filterLastReplacedDate?: string;
  filterReplacementDueDate?: string;
  lastUpdated: string;
  currentHolder?: string;
  status: AssetStatus;
  pendingChecks?: QuarantineCheckKey[];
  quarantineReason?: string;
  notes?: string;
  alerts?: string[];
  history: LifecycleEvent[];
}

export interface Alert {
  id: string;
  title: string;
  description: string;
  severity: AlertSeverity;
  category:
    | "quarantine"
    | "end_of_life"
    | "filter"
    | "usage"
    | "inspection"
    | "reorder"
    | "service";
  assetId?: string;
  roleTargets: UserRole[];
  facility: string;
  product: string;
  status: AssetStatus | "open" | "review";
  createdAt: string;
}

export interface Activity {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  actor: string;
  assetId?: string;
  kind:
    | "scan"
    | "inspection"
    | "wash"
    | "quarantine"
    | "alert"
    | "issue"
    | "filter"
    | "service";
}

export interface IssueReport {
  id: string;
  itemId?: string;
  issueType: string;
  severity: AlertSeverity;
  description: string;
  reporterType: "staff" | "public";
  contactDetails?: string;
  createdAt: string;
  photos?: string[];
}

export interface NotificationPreferences {
  critical: boolean;
  warnings: boolean;
  reorder: boolean;
  emailDigest: boolean;
}

export interface DashboardMetric {
  label: string;
  value: string;
  helper: string;
  tone: LifecycleTone;
}

export interface ReportPoint {
  label: string;
  value: number;
}

export type ReportChartType = "bar" | "line" | "donut" | "stacked" | "area";

export interface ReportChart {
  title: string;
  subtitle: string;
  data: ReportPoint[];
  colorClass?: string;
  type?: ReportChartType;
}

export interface ReportMetric {
  label: string;
  value: string;
  helper: string;
  tone: LifecycleTone;
}

export interface ReportTableRow {
  label: string;
  product?: string;
  location?: string;
  value: string;
  status?: string;
}

export interface ReportView {
  metrics: ReportMetric[];
  charts: ReportChart[];
  tables: Array<{
    title: string;
    subtitle: string;
    rows: ReportTableRow[];
  }>;
}

export interface ReportsState {
  operational: ReportView;
  client: ReportView;
  investor: ReportView;
}

export interface SuggestedAction {
  status: AssetStatus;
  label: string;
  description: string;
  helperLabel: string;
}

export interface BatchException {
  assetId: string;
  reason: string;
}

export interface BatchRecord {
  id: string;
  action: BatchActionKey;
  itemIds: string[];
  totalScanned: number;
  successCount: number;
  exceptionCount: number;
  actor: string;
  createdAt: string;
}
