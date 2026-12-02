import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Sora } from "next/font/google";
import "./globals.css";
import { site } from "@/lib/site";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { AuthProvider } from "@/components/providers/auth-provider";
import { FavoritesProvider } from "@/components/providers/favorites-provider";
import { Navbar } from "@/components/features/navbar";
import { Footer } from "@/components/features/footer";

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Acceleron Autos — Performance & Premium Used Cars in Manchester",
    template: "%s · Acceleron Autos",
  },
  description:
    "Hand-picked performance and premium used cars in Manchester. 160-point inspections, transparent pricing, 7-day returns, and test drives 7 days a week.",
  openGraph: {
    type: "website",
    siteName: site.name,
    title: "Acceleron Autos — Performance & Premium Used Cars",
    description:
      "Every car inspected 160 ways and priced with nothing to hide. Browse the stock, compare, and book your test drive.",
    images: [{ url: "/images/hero.jpg", width: 1600, height: 900 }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f4f0" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0c10" },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${sora.variable} bg-background font-sans text-foreground antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
        >
          <AuthProvider>
            <FavoritesProvider>
              <a
                href="#main-content"
                className="sr-only z-[100] rounded-full bg-primary px-5 py-2.5 font-display text-sm font-bold text-primary-foreground focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
              >
                Skip to content
              </a>
              <Navbar />
              <main id="main-content" className="pt-16">
                {children}
              </main>
              <Footer />
            </FavoritesProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}