import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Navbar from "../modules/components/common/Navbar";
import Footer from "../modules/components/common/Footer";
import { CartProvider } from "@/modules/context/CartContext";
import CartDrawer from "@/modules/components/cart/CartDrawer";
import { getShopifyCollections } from "@/lib/products";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AdhiraMart — Conscious Living, Handpicked Crafts & Home Decor",
  description:
    "Discover thoughtfully curated products for home decor, personal care, kitchen, kids, and pets at AdhiraMart.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#FAF7F2",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const collections = await getShopifyCollections().catch(() => []);

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#FAF7F2] text-primary overflow-x-clip">
        <CartProvider>
          <Navbar initialCollections={collections} />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}


