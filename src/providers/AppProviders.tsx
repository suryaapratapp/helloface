"use client";

import { PropsWithChildren, useEffect } from "react";

import { ToastHost } from "@/components/ToastHost";
import { useAssetStore } from "@/store/useAssetStore";

export const AppProviders = ({ children }: PropsWithChildren) => {
  const bootstrap = useAssetStore((state) => state.bootstrap);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  return (
    <>
      {children}
      <ToastHost />
    </>
  );
};
