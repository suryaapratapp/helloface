import "@/lib/ensureStorage";
import type { ReactNode } from "react";
import type { Metadata } from "next";

import "./globals.css";
import { AppProviders } from "@/providers/AppProviders";

export const metadata: Metadata = {
  title: "HelloFace",
  description: "HelloFace reusable mask lifecycle tracking frontend demo",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-brand-page font-sans text-brand-text antialiased">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
