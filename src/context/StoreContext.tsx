"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { CartItem } from "@/lib/types";
import {
  DEFAULT_SITE_MESSAGES,
  DEMO_MESSAGES_KEY,
  DEMO_OFFERS_KEY,
  SiteMessages,
} from "@/lib/store-settings";

interface StoreContextValue {
  cart: CartItem[];
  wishlist: string[];
  siteMessages: SiteMessages;
  productOffers: Record<string, number>;
  updateSiteMessages: (next: Partial<SiteMessages>) => void;
  resetSiteMessages: () => void;
  setProductOffer: (productId: string, discountPercent: number) => void;
  addToCart: (item: CartItem) => void;
  removeFromCart: (variantId: string) => void;
  updateQty: (variantId: string, qty: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  cartCount: number;
  cartSubtotalPaise: number;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_KEY = "thinkaroo_cart_v1";
const WISHLIST_KEY = "thinkaroo_wishlist_v1";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [siteMessages, setSiteMessages] = useState<SiteMessages>(
    DEFAULT_SITE_MESSAGES
  );
  const [productOffers, setProductOffers] = useState<Record<string, number>>(
    {}
  );
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_KEY);
      const savedWish = localStorage.getItem(WISHLIST_KEY);
      const savedMsgs = localStorage.getItem(DEMO_MESSAGES_KEY);
      const savedOffers = localStorage.getItem(DEMO_OFFERS_KEY);
      if (savedCart) setCart(JSON.parse(savedCart));
      if (savedWish) setWishlist(JSON.parse(savedWish));
      if (savedMsgs) {
        setSiteMessages({ ...DEFAULT_SITE_MESSAGES, ...JSON.parse(savedMsgs) });
      }
      if (savedOffers) {
        setProductOffers(JSON.parse(savedOffers));
      }
    } catch {
      // ignore storage errors
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist, hydrated]);

  const updateSiteMessages = (next: Partial<SiteMessages>) => {
    setSiteMessages((prev) => {
      const merged = { ...prev, ...next };
      try {
        localStorage.setItem(DEMO_MESSAGES_KEY, JSON.stringify(merged));
      } catch {
        // ignore
      }
      return merged;
    });
  };

  const resetSiteMessages = () => {
    setSiteMessages(DEFAULT_SITE_MESSAGES);
    try {
      localStorage.removeItem(DEMO_MESSAGES_KEY);
    } catch {
      // ignore
    }
  };

  const setProductOffer = (productId: string, discountPercent: number) => {
    const clamped = Math.min(90, Math.max(0, Math.round(discountPercent || 0)));
    setProductOffers((prev) => {
      const next = { ...prev, [productId]: clamped };
      try {
        localStorage.setItem(DEMO_OFFERS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const addToCart = (item: CartItem) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.variantId === item.variantId);
      if (existing) {
        return prev.map((i) =>
          i.variantId === item.variantId
            ? { ...i, quantity: i.quantity + item.quantity }
            : i
        );
      }
      return [...prev, item];
    });
  };

  const removeFromCart = (variantId: string) => {
    setCart((prev) => prev.filter((i) => i.variantId !== variantId));
  };

  const updateQty = (variantId: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(variantId);
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.variantId === variantId ? { ...i, quantity: qty } : i
      )
    );
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const cartSubtotalPaise = cart.reduce(
    (sum, i) => sum + i.pricePaise * i.quantity,
    0
  );

  return (
    <StoreContext.Provider
      value={{
        cart,
        wishlist,
        siteMessages,
        productOffers,
        updateSiteMessages,
        resetSiteMessages,
        setProductOffer,
        addToCart,
        removeFromCart,
        updateQty,
        clearCart,
        toggleWishlist,
        cartCount,
        cartSubtotalPaise,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
