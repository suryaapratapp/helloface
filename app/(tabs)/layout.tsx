"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, Boxes, ChartColumnBig, Grid2x2, Search, ScanLine, UserRound } from "lucide-react";
import { useEffect } from "react";

import { FloatingScanButton } from "@/components/FloatingScanButton";
import { BrandMark } from "@/components/BrandMark";
import { useAssetStore } from "@/store/useAssetStore";
import { useSessionStore } from "@/store/useSessionStore";
import { getRoleAlerts } from "@/utils/metrics";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: Grid2x2 },
  { href: "/scan", label: "Scan", icon: ScanLine },
  { href: "/assets", label: "Assets", icon: Boxes },
  { href: "/alerts", label: "Alerts", icon: Bell },
  { href: "/reports", label: "Reports", icon: ChartColumnBig },
  { href: "/profile", label: "Profile", icon: UserRound },
];

const pageMeta: Record<string, { title: string; subtitle: string }> = {
  "/dashboard": { title: "Dashboard", subtitle: "Fast operational overview" },
  "/scan": { title: "Scan", subtitle: "Quick item handling" },
  "/assets": { title: "Assets", subtitle: "Find and review items" },
  "/alerts": { title: "Alerts", subtitle: "What needs action now" },
  "/reports": { title: "Reports", subtitle: "Operational, client, investor" },
  "/profile": { title: "Profile", subtitle: "Preferences and support" },
};

export default function TabsLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useSessionStore((state) => state.user);
  const alerts = useAssetStore((state) => state.alerts);
  const count = getRoleAlerts(alerts, user?.role).length;

  useEffect(() => {
    if (!user) {
      router.replace("/login");
    }
  }, [router, user]);

  if (!user) return null;

  const navItems = nav.filter((item) => item.href !== "/reports" || user.role === "admin");
  const header = pageMeta[pathname] ?? { title: "HelloFace", subtitle: user.facility };

  return (
    <>
      <div className="sticky top-0 z-30 border-b border-white/80 bg-white/80 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="min-w-0">
            <BrandMark compact />
            <div className="mt-2">
              <p className="text-base font-bold text-brand-text">{header.title}</p>
              <p className="text-sm text-brand-muted">{header.subtitle}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => router.push("/assets")}
              className="flex h-11 w-11 items-center justify-center rounded-2xl border border-brand-border bg-white text-brand-secondary shadow-soft"
              aria-label="Search items"
            >
              <Search className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => router.push("/alerts")}
              className="relative flex h-11 w-11 items-center justify-center rounded-2xl border border-brand-border bg-white text-brand-secondary shadow-soft"
              aria-label="View alerts"
            >
              <Bell className="h-5 w-5" />
              {count ? (
                <span className="absolute right-1.5 top-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-danger px-1 text-[10px] text-white">
                  {count}
                </span>
              ) : null}
            </button>
          </div>
        </div>
      </div>
      {children}
      {pathname !== "/scan" ? <FloatingScanButton /> : null}
      <nav className="surface-glass fixed inset-x-0 bottom-0 z-30 border-t border-white/70">
        <div className={`mx-auto grid max-w-5xl items-center px-1 py-2 ${navItems.length === 5 ? "grid-cols-5" : "grid-cols-6"}`}>
          {navItems.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex min-w-0 flex-col items-center gap-1 rounded-2xl px-1 py-2 text-[11px] font-semibold transition ${
                  active ? "text-brand-secondary" : "text-brand-soft"
                }`}
              >
                <div className={`rounded-2xl p-2 ${active ? "bg-brand-tint" : ""}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <span>{item.label}</span>
                {item.href === "/alerts" && count ? (
                  <span className="absolute right-[18%] top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-danger px-1 text-[10px] text-white">
                    {count}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
