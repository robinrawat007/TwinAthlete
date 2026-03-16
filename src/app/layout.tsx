import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Syne, DM_Sans } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";

const syne = Syne({
  subsets: ["latin"],
  variable: "--font-syne",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#0EA5E9",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: {
    default: "TwinAthlete | Talk to Any Athlete in History",
    template: "%s | TwinAthlete",
  },
  description: "TwinAthlete is the world's first unlimited AI athlete platform. Talk to any athlete, from Virat Kohli to Kobe Bryant, built from their real public record.",
  metadataBase: new URL("https://twinathlete.io"),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://twinathlete.io",
    siteName: "TwinAthlete",
    title: "TwinAthlete | Every Athlete. Any Sport. Any Era.",
    description: "The first unlimited AI athlete platform. Talk to Virat Kohli, Kobe Bryant, and more.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "TwinAthlete - Talk to Any Athlete",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "TwinAthlete | Talk to Any Athlete",
    description: "Unlimited AI athlete twins built from real data.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en">
      <body className={`${syne.variable} ${dmSans.variable} font-body bg-bg-primary text-text-primary antialiased`}>
        {children}
      </body>
      </html>
    </ClerkProvider>
  );
}


