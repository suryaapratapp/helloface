import { ReactNode } from "react";

import { BRAND_FOOTER } from "@/constants/app";

export const ScreenShell = ({
  title,
  subtitle,
  right,
  children,
}: {
  title?: string;
  subtitle?: string;
  right?: ReactNode;
  children: ReactNode;
}) => (
  <main className="app-shell min-h-dvh pb-28">
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 pb-10 pt-5 sm:px-6">
      {(title || subtitle || right) && (
        <header className="flex items-start justify-between gap-4">
          <div className="max-w-3xl space-y-2">
            {title ? <h1 className="text-2xl font-bold tracking-tight text-brand-text sm:text-3xl">{title}</h1> : null}
            {subtitle ? <p className="text-sm leading-6 text-brand-muted sm:text-base">{subtitle}</p> : null}
          </div>
          {right ? <div className="shrink-0">{right}</div> : null}
        </header>
      )}
      {children}
      <footer className="border-t border-brand-border pt-5 text-center text-xs font-semibold uppercase tracking-[0.16em] text-brand-soft">
        {BRAND_FOOTER}
      </footer>
    </div>
  </main>
);
