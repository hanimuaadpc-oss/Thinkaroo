import { getActiveBanners, getCategories, getProducts } from "@/lib/catalog";
import { HomeClient } from "@/components/HomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [banners, categories, allProducts] = await Promise.all([
    getActiveBanners(),
    getCategories(),
    getProducts(),
  ]);

  const hero = banners[0];
  const heroImage = hero?.image_url || "/images/hero-stationery.jpg";
  const newArrivals = allProducts.filter((p) => p.is_new_arrival).slice(0, 4);
  const bestsellers = allProducts.filter((p) => p.is_bestseller).slice(0, 4);
  const giftSets = allProducts.filter((p) => p.is_gift_set).slice(0, 4);

  return (
    <HomeClient
      heroImage={heroImage}
      ctaLink={hero?.cta_link ?? "/shop"}
      categories={categories}
      newArrivals={newArrivals}
      bestsellers={bestsellers}
      giftSets={giftSets}
    />
  );
}
