import { ProductDefinition } from "@/types/domain";

export const APP_NAME = "HelloFace";

export const HELLOFACE_COPY = {
  mission:
    "Track, verify, and safely return reusable surgical masks and respirators with clear service visibility.",
  quarantineNote:
    "Quarantine is a controlled holding stage to ensure items are fully decontaminated, safe, and verified before reuse.",
  publicDescription:
    "HelloFace provides traceable lifecycle visibility for reusable healthcare products, helping teams reuse safely, replace at the right time, and reduce waste.",
};

export const BRAND_FOOTER = "Designed and developed by CIRCAI LTD";

export const FACILITIES = [
  "St. Anne's Hospital",
  "Northside Decontamination Hub",
  "Mercy Health Centre",
];

export const PRODUCT_CATALOG: Record<string, ProductDefinition> = {
  vision_surgical_mask: {
    key: "vision_surgical_mask",
    name: "Vision Surgical Mask",
    shortName: "Vision",
    type: "reusable_surgical_mask",
    imageSrc: "/vision face mask.jpg",
    description:
      "Reusable surgical mask with tracked wash lifecycle, inspection checks, and clear end-of-life handling.",
    lifecycleType: "wash_limit",
    washLimit: 75,
  },
  p3_connect_half_mask_respirator: {
    key: "p3_connect_half_mask_respirator",
    name: "P3 Connect Half Mask Respirator",
    shortName: "P3 Connect",
    type: "respirator",
    imageSrc: "/p3 connect.png",
    description:
      "Reusable respirator with scheduled filter replacement and service-readiness tracking for operational teams.",
    lifecycleType: "filter_service",
    filterReplacementIntervalDays: 30,
  },
};

export const MANUAL_LINKS = [
  { title: "Vision Surgical Mask instructions", href: "#" },
  { title: "P3 Connect filter guidance", href: "#" },
  { title: "Cleaning, maintenance, and sustainability", href: "#" },
];
