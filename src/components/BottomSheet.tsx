"use client";

import { ReactNode, useEffect } from "react";
import { X } from "lucide-react";

import { cn } from "@/lib/utils";

export const BottomSheet = ({
  visible,
  title,
  subtitle,
  onClose,
  footer,
  sheetClassName,
  bodyClassName,
  children,
}: {
  visible: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  footer?: ReactNode;
  sheetClassName?: string;
  bodyClassName?: string;
  children: ReactNode;
}) => {
  useEffect(() => {
    if (!visible || typeof document === "undefined") return;

    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/45">
      <button type="button" onClick={onClose} className="absolute inset-0" aria-label="Close overlay" />
      <div
        role="dialog"
        aria-modal="true"
        className={cn(
          "absolute inset-x-0 bottom-0 mx-auto flex max-h-[min(92dvh,52rem)] w-full max-w-3xl flex-col overflow-hidden rounded-t-[2rem] bg-white shadow-soft",
          sheetClassName,
        )}
      >
        <div className="sticky top-0 z-10 border-b border-slate-100 bg-white/95 px-4 pb-4 pt-3 backdrop-blur sm:px-6">
          <div className="mx-auto mb-4 h-1.5 w-16 rounded-full bg-brand-border" />
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-xl font-bold tracking-tight text-brand-text">{title}</h3>
              {subtitle ? <p className="text-sm leading-6 text-brand-muted">{subtitle}</p> : null}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-brand-border text-brand-secondary"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
        <div
          className={cn(
            "min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-[calc(env(safe-area-inset-bottom)+1.25rem)] pt-4 sm:px-6",
            bodyClassName,
          )}
        >
          {children}
        </div>
        {footer ? (
          <div className="border-t border-slate-100 bg-white px-4 pb-[calc(env(safe-area-inset-bottom)+1rem)] pt-4 sm:px-6">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
};
