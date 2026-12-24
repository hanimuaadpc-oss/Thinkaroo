import Link from "next/link";
import { ThinkarooLogo } from "@/components/ThinkarooLogo";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-ink/10 bg-cream text-ink">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 sm:px-8 md:grid-cols-4">
        <div>
          <ThinkarooLogo width={125} />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink/75">
            Thoughtfully crafted pastel stationery for curious minds and bright
            ideas. Shipping across India from thinkaroo.in.
          </p>
        </div>

        <div>
          <h3 className="font-serif text-lg font-medium italic text-ink">
            Shop
          </h3>
          <ul className="mt-3 space-y-2 text-[13px] text-ink/80">
            <li>
              <Link href="/shop" className="hover:text-roo-orange">
                All Stationery
              </Link>
            </li>
            <li>
              <Link href="/shop?tag=new" className="hover:text-roo-orange">
                New Arrivals
              </Link>
            </li>
            <li>
              <Link href="/shop?tag=bestseller" className="hover:text-roo-orange">
                Bestsellers
              </Link>
            </li>
            <li>
              <Link href="/shop?tag=gift" className="hover:text-roo-orange">
                Gift Sets
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-serif text-lg font-medium italic text-ink">
            Customer Care
          </h3>
          <ul className="mt-3 space-y-2 text-[13px] text-ink/80">
            <li>
              <Link href="/orders/track" className="hover:text-roo-orange">
                Track Order
              </Link>
            </li>
            <li>
              <Link href="/shipping" className="hover:text-roo-orange">
                Shipping Policy
              </Link>
            </li>
            <li>
              <Link href="/returns" className="hover:text-roo-orange">
                Returns &amp; Refunds
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-roo-orange">
                Contact Us
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-serif text-lg font-medium italic text-ink">
            About
          </h3>
          <ul className="mt-3 space-y-2 text-[13px] text-ink/80">
            <li>
              <Link href="/about" className="hover:text-roo-orange">
                Our Story
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="hover:text-roo-orange">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-roo-orange">
                Terms of Service
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-ink/8 py-5 text-center text-xs tracking-wide text-ink/60">
        © {new Date().getFullYear()} Thinkaroo (thinkaroo.in). All rights reserved.
      </div>
    </footer>
  );
}
