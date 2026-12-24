export type UserRole = "customer" | "staff" | "owner";

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  name: string;
  sku: string;
  price_paise: number;
  stock_qty: number;
  is_active: boolean;
}

export interface ProductImage {
  id: string;
  product_id: string;
  storage_path: string;
  url: string;
  alt_text: string;
  sort_order: number;
}

export interface Product {
  id: string;
  category_id: string | null;
  name: string;
  slug: string;
  description: string;
  base_price_paise: number;
  discount_percent?: number;
  is_new_arrival: boolean;
  is_bestseller: boolean;
  is_gift_set: boolean;
  is_active: boolean;
  category?: Category | null;
  variants?: ProductVariant[];
  images?: ProductImage[];
}

export interface HomeBanner {
  id: string;
  title: string;
  subtitle: string;
  cta_text: string;
  cta_link: string;
  image_url: string;
  sort_order: number;
  is_active: boolean;
}

export interface CartItem {
  productId: string;
  variantId: string;
  productName: string;
  variantName: string;
  slug: string;
  pricePaise: number;
  quantity: number;
  imageUrl: string;
}

export interface ShippingAddress {
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
}
