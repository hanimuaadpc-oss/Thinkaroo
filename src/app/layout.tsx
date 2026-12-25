import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ThinkuChat } from "@/components/ThinkuChat";
import { IntroSplash } from "@/components/IntroSplash";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Thinkaroo | Cute, Aesthetic Stationery (thinkaroo.in)",
  description:
    "Building Creative Minds — Pastel hardcover journals, smooth gel pens, stickers, and curated stationery gift sets. Shipping across India.",
  icons: {
    icon: "/images/thinkaroo-logo.png",
    apple: "/images/thinkaroo-logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${dmSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-ink">
        <StoreProvider>
          <IntroSplash />
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <ThinkuChat />
        </StoreProvider>
      </body>
    </html>
  );
}
