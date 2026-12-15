import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Syne } from "next/font/google";
import { ShopShell } from "@/components/ShopShell";
import "./globals.css";

const syne = Syne({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-syne",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title:
    "STOFFWERK — Dark Atelier Archive · Personal Demo / Portfolio Project",
  description:
    "Dark Atelier / Runway Noir apparel archive storefront and client-side operations console built with Next.js App Router, TypeScript, Tailwind CSS v4, and localStorage persistence.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`dark ${syne.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-[#0A0A0B] text-[#F5F5F3] antialiased selection:bg-[#3B82F6]/35 selection:text-[#F5F5F3]">
        <ShopShell>{children}</ShopShell>
      </body>
    </html>
  );
}
