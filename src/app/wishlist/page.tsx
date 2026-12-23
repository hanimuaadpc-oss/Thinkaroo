"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useStore } from "@/context/StoreContext";
import { Product } from "@/lib/types";
import { ProductCard } from "@/components/ProductCard";
import { SAMPLE_PRODUCTS } from "@/data/sample-catalog";

export default function WishlistPage() {
  const { wishlist } = useStore();
  const [products, setProducts] = useState<Product[]>(SAMPLE_PRODUCTS);

  useEffect(() => {
    fetch("/api/products")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.products?.length) setProducts(data.products);
      })
      .catch(() => {});
  }, []);

  const wishedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-heading text-3xl font-semibold text-ink">
        Your Wishlist
      </h1>

      {wishedProducts.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-sky/30 bg-sky/15 p-10 text-center">
          <p className="font-heading text-lg text-ink">
            No saved items yet.
          </p>
          <Link
            href="/shop"
            className="mt-4 inline-block rounded-full bg-roo-orange px-6 py-2.5 font-heading text-sm font-medium text-white"
          >
            Browse stationery
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {wishedProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
