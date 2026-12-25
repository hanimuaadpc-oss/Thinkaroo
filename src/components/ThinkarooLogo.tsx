"use client";

import { useEffect, useRef, useState } from "react";

interface ThinkarooLogoProps {
  width?: number;
  withBadge?: boolean;
}

/**
 * Renders the exact transparent Thinkaroo logo from /images/thinkaroo-logo.png
 * without stretching, recoloring, or adding effects, per the Brand Kit.
 */
export function ThinkarooLogo({
  width = 120,
  withBadge = false,
}: ThinkarooLogoProps) {
  const [imgError, setImgError] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth === 0) {
      setImgError(true);
    }
  }, []);

  const inner = imgError ? (
    <span className="font-serif text-2xl font-medium tracking-tight text-ink whitespace-nowrap">
      Thinkaroo<sup className="ml-0.5 font-body text-[10px] font-normal">®</sup>
    </span>
  ) : (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={imgRef}
      src="/images/thinkaroo-logo.png"
      alt="Thinkaroo"
      style={{ width: `${width}px`, height: "auto" }}
      className="block select-none object-contain"
      onError={() => setImgError(true)}
    />
  );

  if (withBadge) {
    return (
      <span className="inline-flex items-center justify-center rounded-2xl bg-white px-4 py-2.5">
        {inner}
      </span>
    );
  }

  return <span className="inline-flex items-center">{inner}</span>;
}
