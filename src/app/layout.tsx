import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import Providers from "@/components/Providers";


const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const description =
  "Laporkan jalan berlubang, lampu mati, atau sampah menumpuk di kota Anda. Kumpulkan dukungan warga dan pantau sampai selesai.";

export const viewport: import("next").Viewport = {
  themeColor: "#426464",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://pantau-kota.vercel.app"),
  title: {
    default: "PantauKota: Laporkan masalah di kota Anda",
    template: "%s | PantauKota",
  },
  description,
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "PantauKota",
    title: "PantauKota: Laporkan masalah di kota Anda",
    description,
  },
  twitter: { card: "summary_large_image" },
  manifest: "/manifest.json",
  icons: {
    icon: "/icons/icon-192x192.png",
    shortcut: "/icons/icon-192x192.png",
    apple: "/icons/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={cn("font-sans", jakarta.variable)}>
      <body className="antialiased text-on-surface bg-surface">
        <Providers>{children}</Providers>

      </body>
    </html>
  );
}

