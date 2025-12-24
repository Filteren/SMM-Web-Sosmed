import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
});

export const metadata: Metadata = {
  title: "NextGen SMM - SMM Panel Indonesia Terpercaya #1",
  description: "Platform SMM Panel terpercaya untuk meningkatkan engagement sosial media. Dapatkan followers, likes, views untuk Instagram, TikTok, Facebook, YouTube dengan harga terjangkau.",
  keywords: "smm panel, smm indonesia, followers instagram, likes tiktok, views youtube, beli followers, jasa followers",
  openGraph: {
    title: "NextGen SMM - SMM Panel Indonesia Terpercaya #1",
    description: "Platform SMM Panel terpercaya untuk meningkatkan engagement sosial media Anda.",
    type: "website",
    locale: "id_ID",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="scroll-smooth">
      <body className={`${inter.variable} ${plusJakarta.variable} font-sans antialiased`}>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: 'hsl(var(--background))',
              border: '1px solid hsl(var(--border))',
              color: 'hsl(var(--foreground))',
            },
          }}
        />
      </body>
    </html>
  );
}
