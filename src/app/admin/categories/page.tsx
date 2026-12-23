import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin-auth";
import { getCategories, getActiveBanners } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const { session } = await requireAdmin("owner");
  if (!session) {
    redirect("/admin/login");
  }

  const [categories, banners] = await Promise.all([
    getCategories(),
    getActiveBanners(),
  ]);

  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 py-10 sm:px-6">
      <div>
        <h1 className="font-heading text-3xl font-semibold text-ink">
          Categories &amp; Banners
        </h1>
        <p className="mt-1 text-sm text-ink/75">
          Owner-only view of active storefront categories and home page hero
          banners.
        </p>
      </div>

      <section className="rounded-3xl border border-sky/30 bg-white p-6">
        <h2 className="font-heading text-lg font-semibold text-ink">
          Categories ({categories.length})
        </h2>
        <ul className="mt-4 divide-y divide-sky/20 text-sm">
          {categories.map((c) => (
            <li key={c.id} className="flex items-center justify-between py-3">
              <div>
                <p className="font-heading font-semibold text-ink">{c.name}</p>
                <p className="text-xs text-ink/70">/shop?category={c.slug}</p>
              </div>
              <span className="rounded-full bg-sunshine/60 px-3 py-1 text-xs font-semibold text-ink">
                Sort: {c.sort_order}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-3xl border border-sky/30 bg-white p-6">
        <h2 className="font-heading text-lg font-semibold text-ink">
          Home Page Banners ({banners.length})
        </h2>
        <ul className="mt-4 divide-y divide-sky/20 text-sm">
          {banners.map((b) => (
            <li key={b.id} className="py-3">
              <p className="font-heading font-semibold text-ink">{b.title}</p>
              <p className="text-xs text-ink/75">{b.subtitle}</p>
              <p className="mt-1 text-xs text-idea-blue">
                CTA: {b.cta_text} → {b.cta_link}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
