"use client";

import Link from "next/link";
import { useStore } from "@/context/StoreContext";
import { Category, Product } from "@/lib/types";
import { ProductCard } from "@/components/ProductCard";

const DELAYS = ["", "delay-100", "delay-200", "delay-300"];

export function HomeClient({
  heroImage,
  ctaLink,
  categories,
  newArrivals,
  bestsellers,
  giftSets,
}: {
  heroImage: string;
  ctaLink: string;
  categories: Category[];
  newArrivals: Product[];
  bestsellers: Product[];
  giftSets: Product[];
}) {
  const { siteMessages } = useStore();

  return (
    <div className="pb-20">
      {/* Full-Bleed Editorial Hero with minimal fade-in entrance */}
      <section className="relative flex min-h-[72vh] w-full items-center justify-center overflow-hidden bg-studio sm:min-h-[80vh]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={heroImage}
          alt="Thinkaroo pastel aesthetic stationery collection"
          className="animate-fade-in absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-ink/25" />

        <div className="relative z-10 mx-auto max-w-2xl px-6 text-center text-white">
          <p className="animate-fade-up text-[11px] font-semibold uppercase tracking-[0.26em] text-white/95">
            {siteMessages.heroEyebrow}
          </p>
          <h1 className="animate-fade-up delay-100 mt-3 font-serif text-5xl font-light italic leading-[1.08] tracking-tight sm:text-6xl md:text-7xl">
            {siteMessages.heroTitle}
          </h1>
          <div className="animate-fade-up delay-200 mt-8">
            <Link
              href={ctaLink}
              className="inline-block bg-white px-9 py-3.5 text-[13px] font-medium tracking-wide text-ink transition-colors hover:bg-sunshine"
            >
              {siteMessages.heroCta}
            </Link>
          </div>
        </div>
      </section>

      {/* Section 1 (Editable: e.g. New Arrivals → Christmas Sales) */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-8">
        <div className="animate-fade-up flex items-baseline justify-between gap-4 border-b border-ink/10 pb-3">
          <h2 className="font-serif text-3xl font-light text-ink sm:text-4xl">
            <em className="italic">{siteMessages.section1Italic}</em>{" "}
            <span className="text-2xl font-normal uppercase tracking-wide sm:text-3xl">
              {siteMessages.section1Caps}
            </span>
          </h2>
          <Link
            href="/shop?tag=new"
            className="whitespace-nowrap text-[13px] font-medium text-ink/80 underline underline-offset-4 hover:text-roo-orange"
          >
            View all
          </Link>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
          {newArrivals.map((p, idx) => (
            <ProductCard
              key={p.id}
              product={p}
              delayClass={DELAYS[idx % DELAYS.length]}
            />
          ))}
        </div>
      </section>

      {/* Section 2: Shop by Category */}
      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-8">
        <div className="animate-fade-up flex items-baseline justify-between gap-4 border-b border-ink/10 pb-3">
          <h2 className="font-serif text-3xl font-light text-ink sm:text-4xl">
            <em className="italic">{siteMessages.section2Italic}</em>{" "}
            <span className="text-2xl font-normal uppercase tracking-wide sm:text-3xl">
              {siteMessages.section2Caps}
            </span>
          </h2>
          <Link
            href="/shop"
            className="whitespace-nowrap text-[13px] font-medium text-ink/80 underline underline-offset-4 hover:text-roo-orange"
          >
            Explore shop
          </Link>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map((cat, idx) => {
            const pastelBg =
              idx % 3 === 0
                ? "bg-sunshine/40"
                : idx % 3 === 1
                ? "bg-sky/25"
                : "bg-apricot/25";
            return (
              <Link
                key={cat.id}
                href={`/shop?category=${cat.slug}`}
                className={`animate-fade-up ${DELAYS[idx % DELAYS.length]} flex min-h-[150px] flex-col justify-between ${pastelBg} p-6 transition-opacity hover:opacity-85`}
              >
                <span className="font-serif text-xl italic text-ink">
                  {cat.name}
                </span>
                <span className="text-[12px] font-medium uppercase tracking-widest text-ink/70">
                  Shop →
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Section 3: Bestsellers */}
      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-8">
        <div className="animate-fade-up flex items-baseline justify-between gap-4 border-b border-ink/10 pb-3">
          <h2 className="font-serif text-3xl font-light text-ink sm:text-4xl">
            <em className="italic">{siteMessages.section3Italic}</em>{" "}
            <span className="text-2xl font-normal uppercase tracking-wide sm:text-3xl">
              {siteMessages.section3Caps}
            </span>
          </h2>
          <Link
            href="/shop?tag=bestseller"
            className="whitespace-nowrap text-[13px] font-medium text-ink/80 underline underline-offset-4 hover:text-roo-orange"
          >
            View all
          </Link>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
          {bestsellers.map((p, idx) => (
            <ProductCard
              key={p.id}
              product={p}
              delayClass={DELAYS[idx % DELAYS.length]}
            />
          ))}
        </div>
      </section>

      {/* Section 4: Gift Sets Editorial Band */}
      <section className="mt-20 bg-cream py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <div className="animate-fade-up flex items-baseline justify-between gap-4 border-b border-ink/10 pb-3">
            <h2 className="font-serif text-3xl font-light text-ink sm:text-4xl">
              <em className="italic">{siteMessages.section4Italic}</em>{" "}
              <span className="text-2xl font-normal uppercase tracking-wide sm:text-3xl">
                {siteMessages.section4Caps}
              </span>
            </h2>
            <Link
              href="/shop?tag=gift"
              className="whitespace-nowrap text-[13px] font-medium text-ink/80 underline underline-offset-4 hover:text-roo-orange"
            >
              Shop gifts
            </Link>
          </div>
          <p className="mt-3 max-w-lg text-sm text-ink/75">
            Curated stationery boxes tied with ribbon — made for birthdays,
            study buddies, and thoughtful moments.
          </p>
          <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
            {giftSets.map((p, idx) => (
              <ProductCard
                key={p.id}
                product={p}
                delayClass={DELAYS[idx % DELAYS.length]}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
