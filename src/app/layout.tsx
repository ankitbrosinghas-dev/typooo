import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Orbitron, Outfit } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
  preload: true,
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const orbitron = Orbitron({
  variable: "--font-orbitron",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

export const viewport: Viewport = {
  themeColor: "#050510",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  colorScheme: "dark",
};

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://typooo.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: "Typooo — Become Faster. Become Limitless.",
    template: "%s | Typooo",
  },
  description:
    "The most immersive typing test ever built. 7 game modes, real-time WPM analytics, stunning visual themes, and a full page-mode analysis. Level up your typing speed.",
  keywords: [
    "typing test",
    "typing speed",
    "WPM test",
    "words per minute",
    "typing game",
    "keyboard speed test",
    "typing practice",
    "coding typing test",
    "monkeytype alternative",
    "typing trainer",
    "keybr alternative",
    "typing speed test online",
  ],
  authors: [{ name: "Typooo" }],
  creator: "Typooo",
  publisher: "Typooo",
  category: "productivity",
  applicationName: "Typooo",

  openGraph: {
    title: "Typooo — Become Faster. Become Limitless.",
    description:
      "7 game modes. Real-time analytics. Stunning visual themes. The most immersive typing experience ever built.",
    type: "website",
    url: APP_URL,
    siteName: "Typooo",
    locale: "en_US",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Typooo — Immersive Typing Test",
        type: "image/png",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Typooo — Become Faster. Become Limitless.",
    description:
      "7 game modes. Real-time analytics. Stunning visual themes. The most immersive typing experience ever built.",
    images: ["/og-image.png"],
    creator: "@typooo",
    site: "@typooo",
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },

  manifest: "/manifest.json",

  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/icon-192.png", sizes: "192x192" }],
    shortcut: "/icons/icon-192.png",
  },

  alternates: {
    canonical: APP_URL,
  },
};

// JSON-LD structured data for SEO
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Typooo",
  description:
    "The most immersive typing test ever built. Train your speed with 7 game modes, real-time analytics, and stunning visual themes.",
  url: APP_URL,
  applicationCategory: "GameApplication",
  operatingSystem: "Any",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  featureList: [
    "7 game modes including Zen, Classic, Survival, Speed Run, Story, Code, and Page mode",
    "Real-time WPM and accuracy analytics",
    "Per-page performance breakdown",
    "7 visual themes",
    "Ambient soundscapes",
    "Keyboard sound effects",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} ${orbitron.variable} ${outfit.variable} h-full antialiased`}
    >
      <head>
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="Typooo" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="format-detection" content="telephone=no" />
        {/* Preconnect to Google Fonts CDN for performance */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* JSON-LD structured data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-[var(--background)] text-[var(--foreground)]">
        {children}
      </body>
    </html>
  );
}
