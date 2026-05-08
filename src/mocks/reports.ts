import { ReportsState } from "@/types/domain";

export const reportSeries: ReportsState = {
  operational: {
    metrics: [
      { label: "Due today", value: "4", helper: "Filter or inspection tasks due this shift", tone: "yellow" },
      { label: "Overdue items", value: "1", helper: "Immediate action required", tone: "red" },
      { label: "Quarantine load", value: "2", helper: "Items awaiting review", tone: "yellow" },
      { label: "Inspections completed", value: "18", helper: "Current working week", tone: "green" },
    ],
    charts: [
      {
        title: "Product usage report",
        subtitle: "Daily handled items across both products",
        data: [
          { label: "Mon", value: 18 },
          { label: "Tue", value: 22 },
          { label: "Wed", value: 20 },
          { label: "Thu", value: 25 },
          { label: "Fri", value: 28 },
        ],
      },
      {
        title: "Filter replacement due report",
        subtitle: "Upcoming and overdue P3 Connect service tasks",
        data: [
          { label: "Due", value: 2 },
          { label: "Soon", value: 1 },
          { label: "Overdue", value: 1 },
        ],
        colorClass: "bg-amber-500",
      },
      {
        title: "Inspection pass / fail",
        subtitle: "Latest validation outcomes",
        data: [
          { label: "Pass", value: 18 },
          { label: "Review", value: 4 },
          { label: "Fail", value: 1 },
        ],
        colorClass: "bg-brand-secondary",
      },
    ],
    tables: [
      {
        title: "Monthly operational summary",
        subtitle: "Useful for supervisors and shift leads",
        rows: [
          { label: "Safe-to-use items", product: "Mixed", location: "All", value: "7", status: "Healthy" },
          { label: "Filter changes due", product: "P3 Connect", location: "All", value: "3", status: "Action needed" },
          { label: "Wash cycles consumed", product: "Vision", location: "All", value: "402", status: "Tracked" },
        ],
      },
    ],
  },
  client: {
    metrics: [
      { label: "Traceable assets", value: "12", helper: "Tracked in current pilot", tone: "blue" },
      { label: "Safe-to-use inventory", value: "7", helper: "Available and serviceable", tone: "green" },
      { label: "Compliance visibility", value: "100%", helper: "Mock traceability coverage", tone: "green" },
      { label: "Assets in exception flow", value: "3", helper: "Quarantine or service watch", tone: "yellow" },
    ],
    charts: [
      {
        title: "Asset availability report",
        subtitle: "Ready stock by location",
        data: [
          { label: "StA", value: 4 },
          { label: "North", value: 2 },
          { label: "Mercy", value: 1 },
        ],
      },
      {
        title: "Traceability overview",
        subtitle: "Recent client-facing operational visibility",
        data: [
          { label: "Use", value: 5 },
          { label: "Wash", value: 3 },
          { label: "Inspect", value: 2 },
          { label: "Hold", value: 2 },
        ],
        colorClass: "bg-brand-secondary",
      },
    ],
    tables: [
      {
        title: "Client-facing product traceability summary",
        subtitle: "Clean visibility for pilot reviews and procurement stakeholders",
        rows: [
          { label: "Vision wash watch", product: "Vision Surgical Mask", location: "Mercy Health Centre", value: "2 items", status: "Monitor" },
          { label: "P3 service readiness", product: "P3 Connect", location: "St. Anne's Hospital", value: "2 ready", status: "Ready" },
          { label: "Quarantine visibility", product: "Mixed", location: "Mercy Health Centre", value: "2 items", status: "Review" },
        ],
      },
    ],
  },
  investor: {
    metrics: [
      { label: "Waste reduction", value: "1.9k", helper: "Single-use items avoided", tone: "green" },
      { label: "Deployment growth", value: "+24%", helper: "Mock quarter-on-quarter", tone: "blue" },
      { label: "Operational throughput", value: "148", helper: "Items processed this month", tone: "blue" },
      { label: "Service readiness", value: "88%", helper: "Healthy active inventory", tone: "green" },
    ],
    charts: [
      {
        title: "Sustainability impact",
        subtitle: "Reuse and waste reduction trend",
        data: [
          { label: "Jan", value: 220 },
          { label: "Feb", value: 310 },
          { label: "Mar", value: 420 },
          { label: "Apr", value: 510 },
        ],
      },
      {
        title: "Operational throughput summary",
        subtitle: "Monthly items handled through the workflow",
        data: [
          { label: "Use", value: 52 },
          { label: "Wash", value: 40 },
          { label: "Inspect", value: 34 },
          { label: "Service", value: 22 },
        ],
        colorClass: "bg-brand-secondary",
      },
    ],
    tables: [
      {
        title: "Investor-facing impact summary",
        subtitle: "Simple high-level pilot metrics",
        rows: [
          { label: "Estimated CO2 saved", value: "248 kg", status: "Positive" },
          { label: "Safe service coverage", value: "88%", status: "Stable" },
          { label: "Pilot locations", value: "3", status: "Growing" },
        ],
      },
    ],
  },
};
