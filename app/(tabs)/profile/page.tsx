"use client";

import type { ReactNode } from "react";
import { ExternalLink, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";

import { BrandMark } from "@/components/BrandMark";
import { HFButton } from "@/components/HFButton";
import { HFCard } from "@/components/HFCard";
import { ScreenShell } from "@/components/ScreenShell";
import { useSessionStore } from "@/store/useSessionStore";

const SettingsRow = ({
  label,
  helper,
  right,
  onClick,
}: {
  label: string;
  helper: string;
  right?: ReactNode;
  onClick?: () => void;
}) => (
  <button
    type="button"
    onClick={onClick}
    className="flex w-full items-center justify-between gap-4 border-b border-slate-100 py-3 text-left last:border-b-0"
  >
    <div className="space-y-1">
      <p className="text-sm font-semibold text-brand-text">{label}</p>
      <p className="text-sm leading-6 text-brand-muted">{helper}</p>
    </div>
    {right}
  </button>
);

export default function ProfilePage() {
  const router = useRouter();
  const {
    user,
    logout,
    isOffline,
    toggleOffline,
    notificationPreferences,
    updateNotificationPreference,
  } = useSessionStore();

  return (
    <ScreenShell title="Profile and settings" subtitle="Personal preferences, guidance, and demo controls.">
      <HFCard>
        <BrandMark compact />
        <div className="mt-4 space-y-1">
          <p className="text-2xl font-bold tracking-tight text-brand-text">{user?.name}</p>
          <p className="text-sm text-brand-muted">
            {user?.role} • {user?.facility}
          </p>
        </div>
      </HFCard>

      <HFCard title="Notifications" subtitle="Keep critical operational signals visible">
        <div className="space-y-1">
          <SettingsRow
            label="Critical alerts"
            helper="End-of-life, quarantine, and safety-critical updates"
            right={<input type="checkbox" checked={notificationPreferences.critical} onChange={(event) => updateNotificationPreference("critical", event.target.checked)} className="h-5 w-5 accent-brand-secondary" />}
          />
          <SettingsRow
            label="Warning alerts"
            helper="Inspection timing and lifecycle threshold warnings"
            right={<input type="checkbox" checked={notificationPreferences.warnings} onChange={(event) => updateNotificationPreference("warnings", event.target.checked)} className="h-5 w-5 accent-brand-secondary" />}
          />
          <SettingsRow
            label="Reorder prompts"
            helper="Show procurement-ready lifecycle nudges"
            right={<input type="checkbox" checked={notificationPreferences.reorder} onChange={(event) => updateNotificationPreference("reorder", event.target.checked)} className="h-5 w-5 accent-brand-secondary" />}
          />
        </div>
      </HFCard>

      <HFCard title="Accessibility and support" subtitle="Designed for fast, low-friction operational use">
        <div className="space-y-1">
          <SettingsRow
            label="Offline state demo"
            helper="Preview sync pending banners and low-connectivity behaviour"
            right={<input type="checkbox" checked={isOffline} onChange={() => toggleOffline()} className="h-5 w-5 accent-brand-secondary" />}
          />
          {user?.role === "admin" ? (
            <SettingsRow
              label="Reports and insights"
              helper="Usage trends, reorder forecast, and sustainability views"
              right={<ChevronRight className="h-5 w-5 text-brand-soft" />}
              onClick={() => router.push("/reports")}
            />
          ) : null}
          <SettingsRow
            label="SOPs and guidance"
            helper="Usage instructions, safety guidance, manuals, and FAQs"
            right={<ChevronRight className="h-5 w-5 text-brand-soft" />}
            onClick={() => router.push("/sop")}
          />
          <SettingsRow
            label="Public QR experience"
            helper="Preview the public-facing product trust page"
            right={<ExternalLink className="h-5 w-5 text-brand-soft" />}
            onClick={() => router.push("/public/VISION-011")}
          />
        </div>
      </HFCard>

      <HFCard title="Theme preview" subtitle="Clinical clarity with HelloFace brand colours">
        <div className="flex gap-3">
          {["#4DB7D3", "#1E5B7A", "#EAF6FB", "#D95A58"].map((color) => (
            <div key={color} className="h-12 w-12 rounded-2xl" style={{ backgroundColor: color }} />
          ))}
        </div>
        <p className="mt-3 text-sm text-brand-muted">Version 1.0.0 • Mobile-first web demo build</p>
      </HFCard>

      <HFButton label="Log out" variant="secondary" onClick={logout} />
    </ScreenShell>
  );
}
