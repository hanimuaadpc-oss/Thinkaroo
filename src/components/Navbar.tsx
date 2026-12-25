"use client";

import Link from "next/link";
import { Heart, ShoppingBag, User, Search, Menu, X } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/context/StoreContext";
import { ThinkarooLogo } from "@/components/ThinkarooLogo";

const CATEGORY_LINKS = [
  { label: "New Arrivals", href: "/shop?tag=new" },
  { label: "Bestsellers", href: "/shop?tag=bestseller" },
  { label: "Notebooks & Journals", href: "/shop?category=notebooks" },
  { label: "Pens & Markers", href: "/shop?category=pens-markers" },
  { label: "Stickers & Washi", href: "/shop?category=stickers-washi" },
  { label: "Desk Organizers", href: "/shop?category=desk-organizers" },
  { label: "Gift Sets", href: "/shop?tag=gift" },
  { label: "Track Order", href: "/orders/track" },
];

export function Navbar() {
  const { cartCount, wishlist, siteMessages } = useStore();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setSearchOpen(false);
    router.push(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : "/shop");
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-cream/95 backdrop-blur border-b border-ink/8">
      {/* Announcement Bar */}
      <div className="bg-sunshine/60 px-4 py-1.5 text-center text-[12px] tracking-wide text-ink">
        {siteMessages.announcementBar}
      </div>

      {/* Main Header Row: Logo (Left Corner) | Elegant THINKAROO Text (Center) | Search/Sign in/Wishlist/Bag (Right) */}
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2.5 sm:px-8">
        {/* Left Corner: Mobile Menu + Transparent Thinkaroo Logo */}
        <div className="flex flex-1 items-center gap-2.5">
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-label="Toggle Menu"
            className="rounded-full p-1.5 text-ink hover:bg-ink/5 md:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Link href="/" aria-label="Thinkaroo Home" className="shrink-0">
            <ThinkarooLogo width={76} />
          </Link>
        </div>

        {/* Center: Exact Serif Thinkaroo® Wordmark */}
        <Link
          href="/"
          className="shrink-0 font-serif text-3xl font-medium tracking-tight text-ink whitespace-nowrap transition-opacity hover:opacity-80"
        >
          Thinkaroo
          <sup className="ml-0.5 font-body text-[11px] font-normal">®</sup>
        </Link>

        {/* Right: Search, Sign in, Wishlist, Bag */}
        <div className="flex flex-1 items-center justify-end gap-3 sm:gap-5">
          <button
            type="button"
            onClick={() => setSearchOpen(!searchOpen)}
            aria-label="Search"
            className="hidden items-center gap-1.5 text-sm text-ink/85 hover:text-ink md:flex"
          >
            <Search className="h-4 w-4 stroke-[1.5]" />
          </button>

          <Link
            href="/account"
            aria-label="Account"
            className="hidden items-center gap-1.5 text-sm text-ink/85 hover:text-ink sm:flex"
          >
            <span>Sign in</span>
          </Link>
          <Link
            href="/account"
            aria-label="Account"
            className="p-1 text-ink hover:text-roo-orange sm:hidden"
          >
            <User className="h-5 w-5 stroke-[1.5]" />
          </Link>

          <Link
            href="/wishlist"
            aria-label="Wishlist"
            className="relative p-1 text-ink hover:text-roo-orange transition-colors"
          >
            <Heart className="h-5 w-5 stroke-[1.5]" />
            {wishlist.length > 0 && (
              <span className="absolute -right-1.5 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-idea-blue text-[10px] font-semibold text-white">
                {wishlist.length}
              </span>
            )}
          </Link>

          <Link
            href="/cart"
            aria-label="Cart"
            className="relative p-1 text-ink hover:text-roo-orange transition-colors"
          >
            <ShoppingBag className="h-5 w-5 stroke-[1.5]" />
            {cartCount > 0 && (
              <span className="absolute -right-1.5 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-roo-orange text-[10px] font-semibold text-white">
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-ink/8 bg-white px-4 py-3">
          <form
            onSubmit={handleSearch}
            className="mx-auto flex max-w-xl items-center gap-2 border-b border-ink/25 pb-1.5"
          >
            <Search className="h-4 w-4 text-ink/60" />
            <input
              type="search"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search journals, gel pens, gift sets..."
              className="flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink/50"
            />
            <button
              type="submit"
              className="text-xs font-medium uppercase tracking-wider text-ink hover:text-roo-orange"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* Secondary Centered Category Row (Desktop) */}
      <nav className="hidden border-t border-ink/5 py-2.5 md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-7 px-6 text-[13px] font-medium tracking-wide text-ink/90">
          {CATEGORY_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="hover:text-roo-orange transition-colors whitespace-nowrap"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </nav>

      {/* Mobile Drawer */}
      {open && (
        <nav className="border-t border-ink/10 bg-cream px-5 py-4 md:hidden">
          <form onSubmit={handleSearch} className="mb-4 flex items-center gap-2 border-b border-ink/20 pb-2">
            <Search className="h-4 w-4 text-ink/60" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search stationery..."
              className="flex-1 bg-transparent text-sm outline-none"
            />
          </form>
          <div className="flex flex-col gap-3 text-sm font-medium text-ink">
            <Link href="/shop" onClick={() => setOpen(false)}>
              Shop All
            </Link>
            {CATEGORY_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            <Link href="/about" onClick={() => setOpen(false)}>
              About
            </Link>
            <Link href="/contact" onClick={() => setOpen(false)}>
              Contact
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
