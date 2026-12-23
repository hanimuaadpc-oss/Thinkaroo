import { createServerSupabase } from "@/lib/supabase/server";
import {
  SAMPLE_BANNERS,
  SAMPLE_CATEGORIES,
  SAMPLE_PRODUCTS,
} from "@/data/sample-catalog";
import { Category, HomeBanner, Product } from "@/lib/types";

export async function getCategories(): Promise<Category[]> {
  const supabase = await createServerSupabase();
  if (!supabase) return SAMPLE_CATEGORIES;

  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error || !data || data.length === 0) return SAMPLE_CATEGORIES;
  return data;
}

export async function getActiveBanners(): Promise<HomeBanner[]> {
  const supabase = await createServerSupabase();
  if (!supabase) return SAMPLE_BANNERS;

  const { data, error } = await supabase
    .from("home_banners")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error || !data || data.length === 0) return SAMPLE_BANNERS;
  return data;
}

export async function getProducts(filters?: {
  categorySlug?: string;
  search?: string;
  tag?: "new" | "bestseller" | "gift";
  sort?: "newest" | "price_asc" | "price_desc";
}): Promise<Product[]> {
  const supabase = await createServerSupabase();
  let products: Product[] = SAMPLE_PRODUCTS;

  if (supabase) {
    const { data, error } = await supabase
      .from("products")
      .select(
        `*, category:categories(*), variants:product_variants(*), images:product_images(*)`
      )
      .eq("is_active", true);

    if (!error && data && data.length > 0) {
      products = data as Product[];
    }
  }

  let filtered = products.filter((p) => p.is_active);

  if (filters?.categorySlug) {
    filtered = filtered.filter(
      (p) => p.category?.slug === filters.categorySlug
    );
  }
  if (filters?.tag === "new") {
    filtered = filtered.filter((p) => p.is_new_arrival);
  } else if (filters?.tag === "bestseller") {
    filtered = filtered.filter((p) => p.is_bestseller);
  } else if (filters?.tag === "gift") {
    filtered = filtered.filter((p) => p.is_gift_set);
  }
  if (filters?.search) {
    const q = filters.search.toLowerCase();
    filtered = filtered.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }

  if (filters?.sort === "price_asc") {
    filtered = [...filtered].sort(
      (a, b) => a.base_price_paise - b.base_price_paise
    );
  } else if (filters?.sort === "price_desc") {
    filtered = [...filtered].sort(
      (a, b) => b.base_price_paise - a.base_price_paise
    );
  }

  return filtered;
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const products = await getProducts();
  return products.find((p) => p.slug === slug) ?? null;
}
