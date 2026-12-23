"use client";

import { useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Tag,
  Image as ImageIcon,
  ShieldCheck,
  Lock,
} from "lucide-react";
import { formatINR } from "@/lib/format";
import { SAMPLE_CATEGORIES, SAMPLE_PRODUCTS } from "@/data/sample-catalog";
import { useStore } from "@/context/StoreContext";
import { getDiscountedPricePaise } from "@/lib/store-settings";

type DemoTab = "dashboard" | "products" | "orders" | "coupons" | "banners" | "audit";
type DemoRole = "owner" | "staff";

interface DemoProduct {
  id: string;
  name: string;
  category: string;
  pricePaise: number;
  stock: number;
  active: boolean;
}

interface DemoOrder {
  id: string;
  orderNumber: string;
  customer: string;
  email: string;
  totalPaise: number;
  status: "pending" | "paid" | "packed" | "shipped" | "delivered" | "refunded";
  date: string;
}

interface DemoCoupon {
  id: string;
  code: string;
  type: "percent" | "fixed_paise";
  value: number;
  minOrderPaise: number;
  active: boolean;
}

interface DemoAudit {
  id: string;
  time: string;
  role: DemoRole;
  action: string;
  detail: string;
}

const INITIAL_PRODUCTS: DemoProduct[] = SAMPLE_PRODUCTS.map((p) => ({
  id: p.id,
  name: p.name,
  category: p.category?.name ?? "Stationery",
  pricePaise: p.base_price_paise,
  stock: p.variants?.reduce((sum, v) => sum + v.stock_qty, 0) ?? 0,
  active: p.is_active,
}));

const INITIAL_ORDERS: DemoOrder[] = [
  {
    id: "ord-1",
    orderNumber: "THK-DEMO-101",
    customer: "Aarav (Demo)",
    email: "aarav@example.com",
    totalPaise: 64800,
    status: "paid",
    date: "2026-12-23",
  },
  {
    id: "ord-2",
    orderNumber: "THK-DEMO-102",
    customer: "Diya (Demo)",
    email: "diya@example.com",
    totalPaise: 89900,
    status: "packed",
    date: "2026-12-22",
  },
  {
    id: "ord-3",
    orderNumber: "THK-DEMO-103",
    customer: "Kabir (Demo)",
    email: "kabir@example.com",
    totalPaise: 39900,
    status: "shipped",
    date: "2026-12-21",
  },
];

const INITIAL_COUPONS: DemoCoupon[] = [
  {
    id: "cpn-1",
    code: "ROO10",
    type: "percent",
    value: 10,
    minOrderPaise: 49900,
    active: true,
  },
];

const OWNER_ONLY_TABS: DemoTab[] = ["coupons", "banners", "audit"];

export function AdminDemoClient() {
  const {
    siteMessages,
    updateSiteMessages,
    resetSiteMessages,
    productOffers,
    setProductOffer,
  } = useStore();
  const [role, setRole] = useState<DemoRole>("owner");
  const [tab, setTab] = useState<DemoTab>("dashboard");
  const [products, setProducts] = useState<DemoProduct[]>(INITIAL_PRODUCTS);
  const [orders, setOrders] = useState<DemoOrder[]>(INITIAL_ORDERS);
  const [coupons, setCoupons] = useState<DemoCoupon[]>(INITIAL_COUPONS);
  const [newProdOffer, setNewProdOffer] = useState("0");
  const [savedNotice, setSavedNotice] = useState("");
  const [auditLogs, setAuditLogs] = useState<DemoAudit[]>([
    {
      id: "log-1",
      time: "Just now",
      role: "owner",
      action: "demo_session_started",
      detail: "Opened interactive local admin demo",
    },
  ]);

  // Add Product form state
  const [newProdName, setNewProdName] = useState("");
  const [newProdPrice, setNewProdPrice] = useState("");
  const [newProdStock, setNewProdStock] = useState("20");

  // Add Coupon form state
  const [newCouponCode, setNewCouponCode] = useState("");
  const [newCouponPercent, setNewCouponPercent] = useState("15");

  const addLog = (action: string, detail: string) => {
    setAuditLogs((prev) => [
      {
        id: `log-${Date.now()}`,
        time: new Date().toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        role,
        action,
        detail,
      },
      ...prev,
    ]);
  };

  const handleRoleSwitch = (next: DemoRole) => {
    setRole(next);
    if (next === "staff" && OWNER_ONLY_TABS.includes(tab)) {
      setTab("dashboard");
    }
    addLog("switch_demo_role", `Switched preview role to ${next}`);
  };

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const pricePaise = Math.round(Number(newProdPrice) * 100);
    const stock = Math.max(0, Number(newProdStock) || 0);
    if (!newProdName.trim() || !Number.isFinite(pricePaise) || pricePaise < 100)
      return;

    const item: DemoProduct = {
      id: `demo-p-${Date.now()}`,
      name: newProdName.trim(),
      category: SAMPLE_CATEGORIES[0].name,
      pricePaise,
      stock,
      active: true,
    };
    setProducts((prev) => [item, ...prev]);
    const offerNum = Math.min(90, Math.max(0, Number(newProdOffer) || 0));
    if (offerNum > 0) setProductOffer(item.id, offerNum);
    addLog(
      "create_product",
      `Added "${item.name}" (${formatINR(pricePaise)}${offerNum ? `, ${offerNum}% off` : ""})`
    );
    setNewProdName("");
    setNewProdPrice("");
    setNewProdStock("20");
    setNewProdOffer("0");
  };

  const toggleProductActive = (id: string) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const next = !p.active;
        addLog("toggle_product", `${p.name} → ${next ? "Active" : "Hidden"}`);
        return { ...p, active: next };
      })
    );
  };

  const updateOrderStatus = (
    id: string,
    next: DemoOrder["status"]
  ) => {
    if (next === "refunded" && role !== "owner") return;
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== id) return o;
        addLog("update_order_status", `${o.orderNumber} → ${next.toUpperCase()}`);
        return { ...o, status: next };
      })
    );
  };

  const handleAddCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const code = newCouponCode.trim().toUpperCase();
    const val = Math.max(1, Math.min(90, Number(newCouponPercent) || 10));
    if (!code) return;
    setCoupons((prev) => [
      {
        id: `cpn-${Date.now()}`,
        code,
        type: "percent",
        value: val,
        minOrderPaise: 49900,
        active: true,
      },
      ...prev,
    ]);
    addLog("create_coupon", `Created ${code} (${val}% off)`);
    setNewCouponCode("");
  };

  const handleSaveBanner = (e: React.FormEvent) => {
    e.preventDefault();
    addLog(
      "update_store_messages",
      `Updated messages → "${siteMessages.section1Italic} ${siteMessages.section1Caps}"`
    );
    setSavedNotice("Saved! Visit Home (/) to see your live storefront messages.");
    setTimeout(() => setSavedNotice(""), 3500);
  };

  const applyChristmasPreset = () => {
    updateSiteMessages({
      announcementBar:
        "Christmas Sale is live — Enjoy up to 20% off curated stationery & gift sets",
      heroEyebrow: "HOLIDAY EDIT 2026",
      heroTitle: "Christmas sales & festive gifts",
      heroCta: "Shop Christmas Sale",
      section1Italic: "Festive edit,",
      section1Caps: "CHRISTMAS SALES",
    });
    addLog("apply_preset", 'Applied "Christmas Sales" storefront preset');
    setSavedNotice("Applied Christmas Sales preset! Check the top bar & Home page.");
    setTimeout(() => setSavedNotice(""), 3500);
  };

  const totalDemoSales = orders
    .filter((o) => o.status !== "refunded")
    .reduce((sum, o) => sum + o.totalPaise, 0);
  const lowStockCount = products.filter((p) => p.stock <= 12).length;

  const navItems: { id: DemoTab; label: string; icon: React.ReactNode; ownerOnly?: boolean }[] = [
    { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: "products", label: "Products & Stock", icon: <Package className="h-4 w-4" /> },
    { id: "orders", label: "Orders", icon: <ShoppingCart className="h-4 w-4" /> },
    { id: "coupons", label: "Coupons", icon: <Tag className="h-4 w-4" />, ownerOnly: true },
    { id: "banners", label: "Messages & Banners", icon: <ImageIcon className="h-4 w-4" />, ownerOnly: true },
    { id: "audit", label: "Audit Logs", icon: <ShieldCheck className="h-4 w-4" />, ownerOnly: true },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
      {/* Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 border border-roo-orange/30 bg-sunshine/45 px-5 py-3.5 text-sm text-ink">
        <div>
          <strong className="font-semibold">Demo Mode (Local Preview Only)</strong>{" "}
          — All figures and changes stay in browser memory. Real{" "}
          <code className="rounded bg-white/70 px-1.5 py-0.5 text-xs">/admin</code>{" "}
          stays protected by Supabase Auth + TOTP 2FA.
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium uppercase tracking-wider text-ink/70">
            Preview Role:
          </span>
          <button
            type="button"
            onClick={() => handleRoleSwitch("owner")}
            className={`px-3 py-1 text-xs font-semibold transition-colors ${
              role === "owner" ? "bg-ink text-white" : "bg-white text-ink border border-ink/15"
            }`}
          >
            Owner
          </button>
          <button
            type="button"
            onClick={() => handleRoleSwitch("staff")}
            className={`px-3 py-1 text-xs font-semibold transition-colors ${
              role === "staff" ? "bg-ink text-white" : "bg-white text-ink border border-ink/15"
            }`}
          >
            Staff
          </button>
        </div>
      </div>

      <div className="mt-8 grid gap-8 md:grid-cols-[220px_1fr]">
        {/* Sidebar */}
        <aside className="space-y-1">
          <h1 className="mb-4 font-serif text-3xl font-light italic text-ink">
            Thinkaroo Admin
          </h1>
          {navItems.map((item) => {
            const locked = Boolean(item.ownerOnly && role !== "owner");
            return (
              <button
                key={item.id}
                type="button"
                disabled={locked}
                onClick={() => setTab(item.id)}
                className={`flex w-full items-center justify-between px-3.5 py-2.5 text-left text-sm transition-colors ${
                  tab === item.id
                    ? "bg-ink text-white"
                    : locked
                    ? "cursor-not-allowed text-ink/35"
                    : "text-ink/85 hover:bg-studio"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  {item.icon}
                  {item.label}
                </span>
                {locked && <Lock className="h-3.5 w-3.5" />}
              </button>
            );
          })}

          <div className="pt-6">
            <Link
              href="/admin/login"
              className="block text-xs text-ink/65 underline underline-offset-4 hover:text-roo-orange"
            >
              ← Back to real Admin Sign In
            </Link>
          </div>
        </aside>

        {/* Main Content */}
        <div className="min-w-0">
          {tab === "dashboard" && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="bg-sunshine/35 p-6">
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-ink/65">
                    Demo Sales
                  </p>
                  <p className="mt-2 font-serif text-4xl font-light text-ink">
                    {formatINR(totalDemoSales)}
                  </p>
                </div>
                <div className="bg-sky/25 p-6">
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-ink/65">
                    Demo Orders
                  </p>
                  <p className="mt-2 font-serif text-4xl font-light text-ink">
                    {orders.length}
                  </p>
                </div>
                <div className="bg-apricot/25 p-6">
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-ink/65">
                    Low Stock Alerts
                  </p>
                  <p className="mt-2 font-serif text-4xl font-light text-roo-orange">
                    {lowStockCount}
                  </p>
                </div>
              </div>

              <div className="border border-ink/10 bg-cream p-6">
                <h2 className="font-serif text-2xl font-light italic text-ink">
                  Role check guide
                </h2>
                <p className="mt-2 text-sm text-ink/80">
                  Switch between <strong>Owner</strong> and <strong>Staff</strong>{" "}
                  above to verify permissions:
                </p>
                <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-ink/80">
                  <li><strong>Owner:</strong> Full access to products, orders, refunds, coupons, banners, and audit logs.</li>
                  <li><strong>Staff:</strong> Products and order fulfillment only; Refunds, Coupons, Banners, and Audit Logs are locked.</li>
                </ul>
              </div>
            </div>
          )}

          {tab === "products" && (
            <div className="space-y-6">
              <form
                onSubmit={handleAddProduct}
                className="grid gap-3 border border-ink/10 bg-cream p-5 sm:grid-cols-4"
              >
                <input
                  type="text"
                  required
                  placeholder="Product name"
                  value={newProdName}
                  onChange={(e) => setNewProdName(e.target.value)}
                  className="border border-ink/20 bg-white px-3.5 py-2 text-sm outline-none sm:col-span-2"
                />
                <input
                  type="number"
                  required
                  min={1}
                  placeholder="Price (₹)"
                  value={newProdPrice}
                  onChange={(e) => setNewProdPrice(e.target.value)}
                  className="border border-ink/20 bg-white px-3.5 py-2 text-sm outline-none"
                />
                <input
                  type="number"
                  min={0}
                  placeholder="Stock"
                  value={newProdStock}
                  onChange={(e) => setNewProdStock(e.target.value)}
                  className="border border-ink/20 bg-white px-3.5 py-2 text-sm outline-none"
                />
                <div className="sm:col-span-4 flex flex-wrap items-center justify-between gap-3">
                  <label className="flex items-center gap-2 text-xs font-medium text-ink/75">
                    Offer %
                    <input
                      type="number"
                      min={0}
                      max={90}
                      value={newProdOffer}
                      onChange={(e) => setNewProdOffer(e.target.value)}
                      className="w-20 border border-ink/20 bg-white px-2.5 py-1.5 text-sm outline-none"
                    />
                  </label>
                  <button
                    type="submit"
                    className="bg-roo-orange px-6 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:opacity-90"
                  >
                    Add Demo Product
                  </button>
                </div>
              </form>

              <div className="overflow-x-auto border border-ink/10 bg-white">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-ink/10 bg-studio text-[11px] uppercase tracking-wider text-ink/70">
                    <tr>
                      <th className="px-4 py-3">Product</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Price</th>
                      <th className="px-4 py-3">Offer %</th>
                      <th className="px-4 py-3">Stock</th>
                      <th className="px-4 py-3">Visibility</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink/8">
                    {products.map((p) => {
                      const offer = productOffers[p.id] ?? 0;
                      const finalPaise = getDiscountedPricePaise(p.pricePaise, offer);
                      return (
                        <tr key={p.id}>
                          <td className="px-4 py-3 font-medium text-ink">{p.name}</td>
                          <td className="px-4 py-3 text-ink/70">{p.category}</td>
                          <td className="px-4 py-3">
                            {offer > 0 ? (
                              <span className="flex items-baseline gap-1.5">
                                <span className="text-xs text-ink/40 line-through">
                                  {formatINR(p.pricePaise)}
                                </span>
                                <span className="font-semibold text-roo-orange">
                                  {formatINR(finalPaise)}
                                </span>
                              </span>
                            ) : (
                              formatINR(p.pricePaise)
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <input
                              type="number"
                              min={0}
                              max={90}
                              aria-label={`Offer percent for ${p.name}`}
                              value={offer}
                              onChange={(e) => {
                                const val = Math.min(
                                  90,
                                  Math.max(0, Number(e.target.value) || 0)
                                );
                                setProductOffer(p.id, val);
                                addLog("set_product_offer", `${p.name} → ${val}% off`);
                              }}
                              className="w-16 border border-ink/20 bg-white px-2 py-1 text-xs outline-none"
                            />
                            <span className="ml-1 text-xs text-ink/60">%</span>
                          </td>
                          <td className="px-4 py-3">{p.stock}</td>
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              onClick={() => toggleProductActive(p.id)}
                              className={`px-3 py-1 text-xs font-medium ${
                                p.active
                                  ? "bg-sky/30 text-ink"
                                  : "bg-ink/10 text-ink/60"
                              }`}
                            >
                              {p.active ? "Active" : "Hidden"}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === "orders" && (
            <div className="overflow-x-auto border border-ink/10 bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-ink/10 bg-studio text-[11px] uppercase tracking-wider text-ink/70">
                  <tr>
                    <th className="px-4 py-3">Order #</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Total</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/8">
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td className="px-4 py-3 font-semibold">{o.orderNumber}</td>
                      <td className="px-4 py-3">
                        <p>{o.customer}</p>
                        <p className="text-xs text-ink/60">{o.email}</p>
                      </td>
                      <td className="px-4 py-3">{formatINR(o.totalPaise)}</td>
                      <td className="px-4 py-3 text-xs text-ink/70">{o.date}</td>
                      <td className="px-4 py-3">
                        <select
                          value={o.status}
                          onChange={(e) =>
                            updateOrderStatus(
                              o.id,
                              e.target.value as DemoOrder["status"]
                            )
                          }
                          className="border border-ink/20 bg-white px-2.5 py-1 text-xs font-medium uppercase"
                        >
                          <option value="pending">pending</option>
                          <option value="paid">paid</option>
                          <option value="packed">packed</option>
                          <option value="shipped">shipped</option>
                          <option value="delivered">delivered</option>
                          {(role === "owner" || o.status === "refunded") && (
                            <option value="refunded">refunded (owner)</option>
                          )}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === "coupons" && role === "owner" && (
            <div className="space-y-6">
              <form
                onSubmit={handleAddCoupon}
                className="flex flex-wrap gap-3 border border-ink/10 bg-cream p-5"
              >
                <input
                  type="text"
                  required
                  placeholder="CODE (e.g. BRIGHT15)"
                  value={newCouponCode}
                  onChange={(e) => setNewCouponCode(e.target.value.toUpperCase())}
                  className="flex-1 border border-ink/20 bg-white px-3.5 py-2 text-sm outline-none"
                />
                <input
                  type="number"
                  min={1}
                  max={90}
                  value={newCouponPercent}
                  onChange={(e) => setNewCouponPercent(e.target.value)}
                  className="w-28 border border-ink/20 bg-white px-3.5 py-2 text-sm outline-none"
                />
                <button
                  type="submit"
                  className="bg-ink px-6 py-2 text-xs font-semibold uppercase tracking-wider text-white"
                >
                  Create Coupon
                </button>
              </form>

              <div className="border border-ink/10 bg-white">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-ink/10 bg-studio text-[11px] uppercase tracking-wider text-ink/70">
                    <tr>
                      <th className="px-4 py-3">Code</th>
                      <th className="px-4 py-3">Discount</th>
                      <th className="px-4 py-3">Min Order</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink/8">
                    {coupons.map((c) => (
                      <tr key={c.id}>
                        <td className="px-4 py-3 font-semibold">{c.code}</td>
                        <td className="px-4 py-3 text-roo-orange font-semibold">
                          {c.value}% off
                        </td>
                        <td className="px-4 py-3">
                          {formatINR(c.minOrderPaise)}
                        </td>
                        <td className="px-4 py-3">Active</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === "banners" && role === "owner" && (
            <form
              onSubmit={handleSaveBanner}
              className="space-y-5 border border-ink/10 bg-cream p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif text-2xl font-light italic text-ink">
                    Storefront Messages &amp; Seasonal Labels
                  </h2>
                  <p className="text-xs text-ink/70">
                    Rename &ldquo;New Arrivals&rdquo; to &ldquo;Christmas Sales&rdquo; or any seasonal campaign — updates live across the store.
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={applyChristmasPreset}
                    className="bg-ink px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:opacity-90"
                  >
                    Try Christmas Sales Preset
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      resetSiteMessages();
                      addLog("reset_messages", "Reset storefront messages to default");
                    }}
                    className="border border-ink/20 bg-white px-4 py-2 text-xs font-medium text-ink hover:bg-studio"
                  >
                    Reset
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-ink/70">
                  Top Announcement Bar Message
                </label>
                <input
                  type="text"
                  value={siteMessages.announcementBar}
                  onChange={(e) =>
                    updateSiteMessages({ announcementBar: e.target.value })
                  }
                  className="mt-1 w-full border border-ink/20 bg-white px-4 py-2.5 text-sm outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-ink/70">
                    Section 1 Italic Label (e.g. New season, / Festive edit,)
                  </label>
                  <input
                    type="text"
                    value={siteMessages.section1Italic}
                    onChange={(e) =>
                      updateSiteMessages({ section1Italic: e.target.value })
                    }
                    className="mt-1 w-full border border-ink/20 bg-white px-4 py-2.5 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-ink/70">
                    Section 1 Main Title (e.g. NEW ARRIVALS / CHRISTMAS SALES)
                  </label>
                  <input
                    type="text"
                    value={siteMessages.section1Caps}
                    onChange={(e) =>
                      updateSiteMessages({ section1Caps: e.target.value })
                    }
                    className="mt-1 w-full border border-ink/20 bg-white px-4 py-2.5 text-sm outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-ink/70">
                    Hero Eyebrow
                  </label>
                  <input
                    type="text"
                    value={siteMessages.heroEyebrow}
                    onChange={(e) =>
                      updateSiteMessages({ heroEyebrow: e.target.value })
                    }
                    className="mt-1 w-full border border-ink/20 bg-white px-4 py-2.5 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-ink/70">
                    Hero Headline
                  </label>
                  <input
                    type="text"
                    value={siteMessages.heroTitle}
                    onChange={(e) =>
                      updateSiteMessages({ heroTitle: e.target.value })
                    }
                    className="mt-1 w-full border border-ink/20 bg-white px-4 py-2.5 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-ink/70">
                    Hero Button Text
                  </label>
                  <input
                    type="text"
                    value={siteMessages.heroCta}
                    onChange={(e) =>
                      updateSiteMessages({ heroCta: e.target.value })
                    }
                    className="mt-1 w-full border border-ink/20 bg-white px-4 py-2.5 text-sm outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="submit"
                  className="bg-roo-orange px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-white"
                >
                  Save &amp; Log Changes
                </button>
                <Link
                  href="/"
                  className="text-xs font-medium text-ink underline underline-offset-4 hover:text-roo-orange"
                >
                  Preview live on Home →
                </Link>
                {savedNotice && (
                  <span className="text-xs font-semibold text-idea-blue">
                    {savedNotice}
                  </span>
                )}
              </div>

              <div className="relative mt-4 flex h-44 items-center justify-center overflow-hidden bg-studio">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/hero-stationery.jpg"
                  alt="Hero preview"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-ink/30" />
                <div className="relative z-10 text-center text-white">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.25em]">
                    {siteMessages.heroEyebrow}
                  </p>
                  <p className="mt-1 font-serif text-3xl italic">
                    {siteMessages.heroTitle}
                  </p>
                  <span className="mt-3 inline-block bg-white px-5 py-1.5 text-xs font-medium text-ink">
                    {siteMessages.heroCta}
                  </span>
                </div>
              </div>
            </form>
          )}

          {tab === "audit" && role === "owner" && (
            <div className="overflow-x-auto border border-ink/10 bg-white">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-ink/10 bg-studio text-[11px] uppercase tracking-wider text-ink/70">
                  <tr>
                    <th className="px-4 py-3">Time</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Action</th>
                    <th className="px-4 py-3">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/8">
                  {auditLogs.map((l) => (
                    <tr key={l.id}>
                      <td className="px-4 py-3 text-xs text-ink/65">{l.time}</td>
                      <td className="px-4 py-3 text-xs font-semibold uppercase">
                        {l.role}
                      </td>
                      <td className="px-4 py-3 font-medium">{l.action}</td>
                      <td className="px-4 py-3 text-ink/75">{l.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
