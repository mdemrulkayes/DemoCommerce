import type { Metadata } from "next";
import { Suspense } from "react";
import { Jost } from "next/font/google";
import { SiteFooter } from "@/components/site-footer";
import { ThemeToggle } from "@/components/theme-toggle";
import { SiteHeader, SiteHeaderFallback } from "@/components/site-header";
import "./globals.css";

// Geometric sans, free alternative to a proprietary luxury typeface.
const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

// Runs before paint: apply the saved theme (default light) to avoid a flash.
const themeInit = `try{document.documentElement.dataset.theme=localStorage.getItem("theme")==="dark"?"dark":"light"}catch(e){document.documentElement.dataset.theme="light"}`;

export const metadata: Metadata = {
  title: "Demo eCommerce",
  description: "Demo eCommerce storefront",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${jost.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      </head>
      <body className="min-h-full flex flex-col">
        <Suspense fallback={<SiteHeaderFallback />}>
          <SiteHeader />
        </Suspense>
        {children}
        <SiteFooter />
        <ThemeToggle />
      </body>
    </html>
  );
}
