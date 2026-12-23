import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin-auth";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { formatINR } from "@/lib/format";
import { SAMPLE_PRODUCTS } from "@/data/sample-catalog";
import { AdminProductsClient } from "@/components/admin/AdminProductsClient";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const { session } = await requireAdmin("staff");
  if (!session) {
    redirect("/admin/login");
  }

  const admin = createAdminSupabase();
  let products: {
    id: string;
    name: string;
    slug: string;
    base_price_paise: number;
    is_active: boolean;
    variants?: { id: string; name: string; sku: string; stock_qty: number }[];
  }[] = SAMPLE_PRODUCTS;

  if (admin) {
    const { data } = await admin
      .from("products")
      .select("id, name, slug, base_price_paise, is_active, variants:product_variants(id, name, sku, stock_qty)")
      .order("created_at", { ascending: false });
    if (data && data.length > 0) {
      products = data;
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-3xl font-semibold text-ink">
            Products &amp; Stock
          </h1>
          <p className="text-sm text-ink/75">
            Create new stationery products and monitor variant stock levels.
          </p>
        </div>
      </div>

      <AdminProductsClient />

      <div className="mt-8 overflow-x-auto rounded-3xl border border-sky/30 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-sky/30 bg-sunshine/25 font-heading text-xs uppercase text-ink">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Variants &amp; Stock</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sky/20">
            {products.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3 font-medium text-ink">{p.name}</td>
                <td className="px-4 py-3 font-heading text-roo-orange">
                  {formatINR(p.base_price_paise)}
                </td>
                <td className="px-4 py-3 text-xs text-ink/80">
                  {p.variants && p.variants.length > 0
                    ? p.variants
                        .map((v) => `${v.name}: ${v.stock_qty}`)
                        .join(" · ")
                    : "No variants yet"}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      p.is_active
                        ? "bg-sky/25 text-ink"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {p.is_active ? "Active" : "Hidden"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
