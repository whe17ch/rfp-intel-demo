import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { Navigation } from "@/components/Navigation";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "RFP Intelligence — Risk Assessment Platform",
  description: "AI-powered RFP evaluation and risk scoring for installation contracts",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} h-full dark`} suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
      </head>
      <body className="min-h-full font-[family-name:var(--font-inter)]" style={{ fontFamily: "var(--font-inter), ui-sans-serif, -apple-system, BlinkMacSystemFont, sans-serif" }}>
        <ThemeProvider>
          <Navigation />
          <main className="lg:pl-56 pt-0 pb-20 lg:pb-0">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6">
              {children}
            </div>
          </main>
        </ThemeProvider>
      </body>
    </html>
  );
}
