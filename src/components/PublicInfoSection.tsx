import { ReactNode } from "react";

export const PublicInfoSection = ({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) => (
  <section className="rounded-card border border-brand-border bg-white p-5 shadow-soft">
    <h2 className="text-lg font-semibold text-brand-text">{title}</h2>
    <div className="mt-3 space-y-2 text-sm leading-6 text-brand-text">{children}</div>
  </section>
);
