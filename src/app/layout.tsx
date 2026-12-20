import type { Metadata } from "next";
import { Inter, Cormorant_Garamond } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import SiteChrome from "@/components/site/SiteChrome";
import { getFooterSettings, getNavigationSettings, getSiteSettings } from "@/lib/settings";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"]
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant"
});

export const metadata: Metadata = {
  title: "The Shady Company",
  description: "Handcrafted wooden pieces from reclaimed materials, made for causes we care about."
};

export const revalidate = 60;

async function loadChrome() {
  try {
    const [nav, site, footer] = await Promise.all([getNavigationSettings(), getSiteSettings(), getFooterSettings()]);
    // Plain JSON so it can be handed to client components.
    return JSON.parse(JSON.stringify({ navItems: nav?.items || [], site: site || null, footer: footer || null }));
  } catch {
    return { navItems: [], site: null, footer: null };
  }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const chrome = await loadChrome();
  return (
    <html lang="en" className={`${inter.variable} ${cormorant.variable} h-full`}>
      <body className="min-h-full flex flex-col">
        <AuthProvider>
          <CartProvider>
            <SiteChrome navItems={chrome.navItems} site={chrome.site} footer={chrome.footer}>
              {children}
            </SiteChrome>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
