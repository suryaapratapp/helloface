import { Info } from "lucide-react";

export const InfoNote = ({ text }: { text: string }) => (
  <div className="flex items-start gap-3 rounded-2xl border border-sky-200 bg-brand-tint px-4 py-3">
    <Info className="mt-0.5 h-5 w-5 shrink-0 text-brand-secondary" />
    <p className="text-sm leading-6 text-brand-text">{text}</p>
  </div>
);
