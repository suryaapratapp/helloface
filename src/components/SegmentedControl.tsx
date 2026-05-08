"use client";

export const SegmentedControl = ({
  options,
  value,
  onChange,
}: {
  options: Array<{ label: string; value: string }>;
  value: string;
  onChange: (value: string) => void;
}) => (
  <div className="flex flex-wrap gap-2 rounded-2xl bg-slate-100 p-1">
    {options.map((option) => {
      const selected = option.value === value;

      return (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
            selected ? "bg-white text-brand-secondary shadow-sm" : "text-brand-muted hover:text-brand-secondary"
          }`}
        >
          {option.label}
        </button>
      );
    })}
  </div>
);
