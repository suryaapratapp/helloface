"use client";

import { useMemo, useState } from "react";

import { AssetIllustration } from "@/components/AssetIllustration";
import { PRODUCT_CATALOG } from "@/constants/app";
import { ProductKey } from "@/types/domain";

export const ProductImage = ({
  productKey,
  alt,
  size = 72,
}: {
  productKey: ProductKey;
  alt: string;
  size?: number;
}) => {
  const [failed, setFailed] = useState(false);
  const src = useMemo(() => PRODUCT_CATALOG[productKey].imageSrc, [productKey]);

  if (failed) {
    return <AssetIllustration size={size} />;
  }

  return (
    <img
      src={src}
      alt={alt}
      width={size}
      height={size}
      onError={() => setFailed(true)}
      className="rounded-2xl object-cover shadow-soft"
      style={{ width: size, height: size }}
    />
  );
};
