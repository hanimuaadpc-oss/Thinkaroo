"use client";

import { useState } from "react";
import { Heart, ShoppingBag, Check } from "lucide-react";
import { Product } from "@/lib/types";
import { formatINR } from "@/lib/format";
import { useStore } from "@/context/StoreContext";
import { getDiscountedPricePaise } from "@/lib/store-settings";

export function ProductDetailClient({ product }: { product: Product }) {
  const { addToCart, wishlist, toggleWishlist, productOffers } = useStore();
  const variants = product.variants?.filter((v) => v.is_active) ?? [];
  const [selectedVariantId, setSelectedVariantId] = useState(
    variants[0]?.id ?? ""
  );
  const [added, setAdded] = useState(false);

  const activeVariant =
    variants.find((v) => v.id === selectedVariantId) ?? variants[0];
  const rawPricePaise = activeVariant?.price_paise ?? product.base_price_paise;
  const offerPercent =
    productOffers[product.id] ?? product.discount_percent ?? 0;
  const pricePaise = getDiscountedPricePaise(rawPricePaise, offerPercent);
  const stockQty = activeVariant?.stock_qty ?? 0;
  const isWished = wishlist.includes(product.id);

  const handleAdd = () => {
    if (!activeVariant || stockQty <= 0) return;
    addToCart({
      productId: product.id,
      variantId: activeVariant.id,
      productName: product.name,
      variantName: activeVariant.name,
      slug: product.slug,
      pricePaise,
      quantity: 1,
      imageUrl: product.images?.[0]?.url ?? "",
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div className="grid gap-8 md:grid-cols-2">
      {/* Photos */}
      <div className="space-y-3">
        <div className="flex aspect-square items-center justify-center overflow-hidden rounded-[2rem] border border-sky/30 bg-sunshine/30">
          {product.images?.[0]?.url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.images[0].url}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="rounded-full bg-white px-5 py-2 font-heading text-sm text-ink/70">
              {product.category?.name ?? "Thinkaroo Stationery"}
            </span>
          )}
        </div>
      </div>

      {/* Info */}
      <div className="flex flex-col justify-center">
        <div className="flex flex-wrap gap-2">
          {product.is_new_arrival && (
            <span className="rounded-full bg-sky/30 px-3 py-1 text-xs font-semibold text-ink">
              New Arrival
            </span>
          )}
          {product.is_bestseller && (
            <span className="rounded-full bg-sunshine px-3 py-1 text-xs font-semibold text-ink">
              Bestseller
            </span>
          )}
          {product.is_gift_set && (
            <span className="rounded-full bg-apricot/35 px-3 py-1 text-xs font-semibold text-ink">
              Gift Set
            </span>
          )}
        </div>

        <h1 className="mt-3 font-heading text-3xl font-semibold text-ink sm:text-4xl">
          {product.name}
        </h1>
        <div className="mt-3 flex items-baseline gap-3">
          <p className="font-heading text-2xl font-semibold text-roo-orange">
            {formatINR(pricePaise)}
          </p>
          {offerPercent > 0 && (
            <>
              <p className="text-base text-ink/45 line-through">
                {formatINR(rawPricePaise)}
              </p>
              <span className="bg-ink px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-white">
                {offerPercent}% OFF
              </span>
            </>
          )}
        </div>
        <p className="mt-4 text-base leading-relaxed text-ink/85">
          {product.description}
        </p>

        {/* Variants */}
        {variants.length > 0 && (
          <div className="mt-6">
            <p className="font-heading text-sm font-medium text-ink">
              Variant
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {variants.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSelectedVariantId(v.id)}
                  className={`rounded-full border px-4 py-2 font-heading text-sm transition-colors ${
                    v.id === activeVariant?.id
                      ? "border-roo-orange bg-roo-orange text-white"
                      : "border-sky/40 bg-white text-ink hover:bg-sunshine/40"
                  }`}
                >
                  {v.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Stock */}
        <p className="mt-4 text-sm font-semibold">
          {stockQty > 5 ? (
            <span className="text-idea-blue">In stock ({stockQty} left)</span>
          ) : stockQty > 0 ? (
            <span className="text-roo-orange">
              Low stock — only {stockQty} left
            </span>
          ) : (
            <span className="text-red-600">Out of stock</span>
          )}
        </p>

        {/* Actions */}
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            disabled={stockQty <= 0}
            onClick={handleAdd}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-roo-orange px-7 py-3.5 font-heading text-base font-medium text-white shadow-sm transition-opacity hover:opacity-95 disabled:opacity-40"
          >
            {added ? (
              <>
                <Check className="h-5 w-5" /> Added to cart
              </>
            ) : (
              <>
                <ShoppingBag className="h-5 w-5" /> Add to cart
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-label="Toggle wishlist"
            className="inline-flex items-center justify-center rounded-full border border-sky/40 bg-white px-5 py-3.5 text-ink hover:bg-sunshine/40"
          >
            <Heart
              className={`h-5 w-5 ${
                isWished ? "fill-roo-orange text-roo-orange" : "text-ink"
              }`}
            />
          </button>
        </div>
      </div>
    </div>
  );
}
