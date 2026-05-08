"use client";

import { useToastStore } from "@/store/useToastStore";

const toneClasses = {
  success: "border-emerald-500",
  info: "border-sky-500",
  warning: "border-amber-500",
  danger: "border-rose-500",
};

export const ToastHost = () => {
  const { toasts, removeToast } = useToastStore();

  return (
    <div className="pointer-events-none fixed inset-x-0 top-4 z-[60] mx-auto flex max-w-xl flex-col gap-3 px-4">
      {toasts.map((toast) => (
        <button
          key={toast.id}
          type="button"
          onClick={() => removeToast(toast.id)}
          className={`pointer-events-auto rounded-2xl border-l-4 bg-white p-4 text-left shadow-soft ${toneClasses[toast.tone]}`}
        >
          <p className="text-sm font-semibold text-brand-text">{toast.title}</p>
          {toast.message ? <p className="mt-1 text-sm leading-6 text-brand-muted">{toast.message}</p> : null}
        </button>
      ))}
    </div>
  );
};
