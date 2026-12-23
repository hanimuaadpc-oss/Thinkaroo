import Link from "next/link";
import { getCategories, getProducts } from "@/lib/catalog";
import { ProductCard } from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{
    category?: string;
    q?: string;
    tag?: "new" | "bestseller" | "gift";
    sort?: "newest" | "price_asc" | "price_desc";
  }>;
}) {
  const params = await searchParams;
  const [categories, products] = await Promise.all([
    getCategories(),
    getProducts({
      categorySlug: params.category,
      search: params.q,
      tag: params.tag,
      sort: params.sort,
    }),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-3xl font-semibold text-ink sm:text-4xl">
            Shop Stationery
          </h1>
          <p className="mt-1 text-sm text-ink/75">
            {products.length} {products.length === 1 ? "item" : "items"} found
          </p>
        </div>

        {/* Search & Sort Form */}
        <form action="/shop" method="GET" className="flex flex-wrap gap-2">
          {params.category && (
            <input type="hidden" name="category" value={params.category} />
          )}
          {params.tag && <input type="hidden" name="tag" value={params.tag} />}
          <input
            type="search"
            name="q"
            defaultValue={params.q ?? ""}
            placeholder="Search notebooks, pens..."
            className="rounded-full border border-sky/40 bg-white px-4 py-2 text-sm text-ink outline-none focus:border-idea-blue"
          />
          <select
            name="sort"
            defaultValue={params.sort ?? "newest"}
            className="rounded-full border border-sky/40 bg-white px-4 py-2 text-sm text-ink outline-none focus:border-idea-blue"
          >
            <option value="newest">Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
          <button
            type="submit"
            className="rounded-full bg-roo-orange px-5 py-2 font-heading text-sm font-medium text-white hover:opacity-95"
          >
            Apply
          </button>
        </form>
      </div>

      {/* Category & Tag Pills */}
      <div className="mt-6 flex flex-wrap gap-2">
        <Link
          href="/shop"
          className={`rounded-full px-4 py-1.5 font-heading text-sm transition-colors ${
            !params.category && !params.tag
              ? "bg-ink text-white"
              : "bg-sunshine/40 text-ink hover:bg-sunshine"
          }`}
        >
          All
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/shop?category=${cat.slug}`}
            className={`rounded-full px-4 py-1.5 font-heading text-sm transition-colors ${
              params.category === cat.slug
                ? "bg-ink text-white"
                : "bg-sky/20 text-ink hover:bg-sky/40"
            }`}
          >
            {cat.name}
          </Link>
        ))}
        <Link
          href="/shop?tag=new"
          className={`rounded-full px-4 py-1.5 font-heading text-sm transition-colors ${
            params.tag === "new"
              ? "bg-roo-orange text-white"
              : "bg-sunshine/50 text-ink hover:bg-sunshine"
          }`}
        >
          New Arrivals
        </Link>
        <Link
          href="/shop?tag=gift"
          className={`rounded-full px-4 py-1.5 font-heading text-sm transition-colors ${
            params.tag === "gift"
              ? "bg-idea-blue text-white"
              : "bg-apricot/30 text-ink hover:bg-apricot/50"
          }`}
        >
          Gift Sets
        </Link>
      </div>

      {/* Product Grid */}
      {products.length === 0 ? (
        <div className="mt-12 rounded-3xl border border-sky/30 bg-sunshine/20 p-10 text-center">
          <p className="font-heading text-lg text-ink">
            No stationery matched your filter.
          </p>
          <Link
            href="/shop"
            className="mt-4 inline-block rounded-full bg-roo-orange px-6 py-2.5 font-heading text-sm font-medium text-white"
          >
            Clear filters
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
