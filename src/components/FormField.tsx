"use client";

import { ReactNode } from "react";

import { cn } from "@/lib/utils";

export const FormField = ({
  id,
  label,
  value,
  onChange,
  placeholder,
  helper,
  error,
  multiline = false,
  icon,
  type = "text",
}: {
  id?: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  helper?: string;
  error?: string;
  multiline?: boolean;
  icon?: ReactNode;
  type?: string;
}) => (
  <label className="flex w-full flex-col gap-2">
    <span className="text-sm font-semibold text-brand-text">{label}</span>
    <div
      className={cn(
        "flex items-start gap-3 rounded-2xl border bg-white px-4 py-3 shadow-sm transition",
        error ? "border-brand-danger" : "border-brand-border",
      )}
    >
      {icon ? <span className="mt-0.5 text-brand-soft">{icon}</span> : null}
      {multiline ? (
        <textarea
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className="min-h-24 flex-1 resize-none bg-transparent text-sm text-brand-text outline-none placeholder:text-brand-soft"
        />
      ) : (
        <input
          id={id}
          type={type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className="min-h-6 flex-1 bg-transparent text-sm text-brand-text outline-none placeholder:text-brand-soft"
        />
      )}
    </div>
    {error ? <span className="text-sm text-brand-danger">{error}</span> : null}
    {!error && helper ? <span className="text-sm text-brand-muted">{helper}</span> : null}
  </label>
);
