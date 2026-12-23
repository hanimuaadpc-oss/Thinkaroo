"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { Product } from "@/lib/types";
import { formatINR } from "@/lib/format";
import { useStore } from "@/context/StoreContext";
import { getDiscountedPricePaise } from "@/lib/store-settings";

const SWATCH_COLORS: Record<string, string> = {
  yellow: "#FFE7A8",
  sunshine: "#FFE7A8",
  sky: "#8FD6F3",
  blue: "#2BA3DC",
  apricot: "#FBB04B",
  orange: "#F47B20",
  pastel: "#FBB04B",
  standard: "#FFE7A8",
};

function getSwatchColor(variantName: string): string {
  const lower = variantName.toLowerCase();
  for (const [key, hex] of Object.entries(SWATCH_COLORS)) {
    if (lower.includes(key)) return hex;
  }
  return "#FFE7A8";
}

export function ProductCard({
  product,
  delayClass = "",
}: {
  product: Product;
  delayClass?: string;
}) {
  const { wishlist, toggleWishlist, productOffers } = useStore();
  const isWished = wishlist.includes(product.id);
  const coverImage = product.images?.[0]?.url;
  const variants = product.variants?.filter((v) => v.is_active) ?? [];

  const offerPercent =
    productOffers[product.id] ?? product.discount_percent ?? 0;
  const finalPricePaise = getDiscountedPricePaise(
    product.base_price_paise,
    offerPercent
  );

  return (
    <article className={`group flex flex-col animate-fade-up ${delayClass}`}>
      {/* Papier-inspired warm cream studio photo frame */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-studio">
        {offerPercent > 0 && (
          <span className="pointer-events-none absolute left-3 top-3 z-10 bg-ink px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest text-white">
            {offerPercent}% OFF
          </span>
        )}

        <Link href={`/product/${product.slug}`} className="block h-full w-full">
          {coverImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={coverImage}
              alt={product.name}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center p-6 text-center">
              <span className="font-serif text-lg italic text-ink/50">
                {product.category?.name ?? "Thinkaroo Stationery"}
              </span>
            </div>
          )}
        </Link>

        {/* Subtle editorial wishlist heart in bottom-right corner */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={isWished ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute bottom-3 right-3 rounded-full p-1.5 text-ink/75 transition-colors hover:bg-white/70 hover:text-roo-orange"
        >
          <Heart
            className={`h-4 w-4 stroke-[1.5] ${
              isWished ? "fill-roo-orange text-roo-orange" : ""
            }`}
          />
        </button>
      </div>

      {/* Papier-inspired details: Title & Price row, Subtitle, Swatches */}
      <Link href={`/product/${product.slug}`} className="mt-3 block space-y-0.5">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-body text-[14px] font-semibold text-ink line-clamp-1">
            {product.name.replace(/^\[Sample\]\s*/i, "")}
          </h3>
          <span className="shrink-0 font-body text-[14px] font-medium text-ink">
            {offerPercent > 0 ? (
              <span className="flex items-baseline gap-1.5">
                <span className="text-[12px] text-ink/45 line-through">
                  {formatINR(product.base_price_paise)}
                </span>
                <span className="text-roo-orange font-semibold">
                  {formatINR(finalPricePaise)}
                </span>
              </span>
            ) : (
              formatINR(product.base_price_paise)
            )}
          </span>
        </div>

        <p className="text-[13px] text-ink/65 line-clamp-1">
          {product.category?.name ?? "Stationery"}
        </p>

        {variants.length > 0 && (
          <div className="flex items-center gap-1.5 pt-1.5">
            {variants.slice(0, 4).map((v) => (
              <span
                key={v.id}
                title={v.name}
                style={{ backgroundColor: getSwatchColor(v.name) }}
                className="h-3.5 w-3.5 rounded-full border border-ink/20"
              />
            ))}
            <span className="ml-1 text-[12px] text-ink/60">
              {variants.length === 1
                ? "1 option"
                : `${variants.length} options`}
            </span>
          </div>
        )}
      </Link>
    </article>
  );
}
