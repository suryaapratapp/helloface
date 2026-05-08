"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { BrandMark } from "@/components/BrandMark";
import { HELLOFACE_COPY } from "@/constants/app";
import { useSessionStore } from "@/store/useSessionStore";

export default function SplashPage() {
  const router = useRouter();
  const user = useSessionStore((state) => state.user);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      router.replace(user ? "/dashboard" : "/login");
    }, 1400);

    return () => window.clearTimeout(timer);
  }, [router, user]);

  return (
    <main className="app-shell flex min-h-dvh flex-col justify-between px-6 py-8">
      <div />
      <section className="mx-auto flex w-full max-w-md flex-col gap-8 rounded-[2rem] border border-white/60 bg-white/70 p-8 shadow-glass backdrop-blur">
        <BrandMark />
        <div className="space-y-4">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand-muted">
            Reusable mask lifecycle
          </p>
          <h1 className="text-4xl font-bold tracking-tight text-brand-text">
            Safe reuse, made visible.
          </h1>
          <p className="text-sm leading-6 text-brand-muted">{HELLOFACE_COPY.mission}</p>
        </div>
      </section>
      <div className="mx-auto flex w-full max-w-md items-center gap-3 text-sm text-brand-muted">
        <span className="h-2 w-2 animate-pulse rounded-full bg-brand-secondary" />
        Preparing your shift-ready dashboard
      </div>
    </main>
  );
}
