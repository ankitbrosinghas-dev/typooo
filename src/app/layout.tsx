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
const SITE_NAME = "Typooo";
const SITE_TITLE = "Typooo - Free Typing Speed Test, WPM Trainer, and Typing Game";
const SITE_DESCRIPTION =
  "Improve your typing speed with Typooo, a free immersive typing test with WPM tracking, accuracy analytics, code practice, game modes, and visual themes.";
const SOCIAL_IMAGE = "/scroll-bg-poster.jpg";

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: SITE_TITLE,
    template: "%s | Typooo",
  },
  description: SITE_DESCRIPTION,
  generator: "Next.js",
  referrer: "origin-when-cross-origin",
  keywords: [
    "Typooo",
    "typing test",
    "typing speed test",
    "typing speed",
    "free typing test",
    "WPM test",
    "WPM trainer",
    "words per minute",
    "typing game",
    "typing games online",
    "keyboard speed test",
    "typing practice",
    "typing practice online",
    "accuracy typing test",
    "coding typing test",
    "code typing practice",
    "monkeytype alternative",
    "typing trainer",
    "keybr alternative",
    "online typing test",
  ],
  authors: [{ name: SITE_NAME, url: APP_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: "productivity",
  applicationName: SITE_NAME,
  formatDetection: {
    telephone: false,
    address: false,
    email: false,
  },
  verification: {
    google: "kVwJmr2VgiyPNAcY02e3UPy28lZQOg0T5XA1IF9N_l0",
  },

  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    type: "website",
    url: APP_URL,
    siteName: SITE_NAME,
    locale: "en_US",
    images: [
      {
        url: SOCIAL_IMAGE,
        width: 1920,
        height: 1080,
        alt: "Typooo immersive typing speed test interface",
        type: "image/jpeg",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: SOCIAL_IMAGE,
        alt: "Typooo immersive typing speed test interface",
      },
    ],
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

  appleWebApp: {
    capable: true,
    title: SITE_NAME,
    statusBarStyle: "black-translucent",
  },

  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: [{ url: "/bg-hero.png", sizes: "1024x1024", type: "image/png" }],
  },

  alternates: {
    canonical: "/",
    languages: {
      "en-US": "/",
      "x-default": "/",
    },
  },

  appLinks: {
    web: {
      url: APP_URL,
      should_fallback: true,
    },
  },
};

// JSON-LD structured data for SEO
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${APP_URL}/#organization`,
      name: SITE_NAME,
      url: APP_URL,
      logo: `${APP_URL}/bg-hero.png`,
    },
    {
      "@type": "WebSite",
      "@id": `${APP_URL}/#website`,
      name: SITE_NAME,
      url: APP_URL,
      description: SITE_DESCRIPTION,
      publisher: {
        "@id": `${APP_URL}/#organization`,
      },
      inLanguage: "en-US",
    },
    {
      "@type": "WebApplication",
      "@id": `${APP_URL}/#webapp`,
      name: SITE_NAME,
      url: APP_URL,
      description: SITE_DESCRIPTION,
      image: `${APP_URL}${SOCIAL_IMAGE}`,
      applicationCategory: ["GameApplication", "EducationalApplication"],
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript. Works in modern web browsers.",
      isAccessibleForFree: true,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      featureList: [
        "Typing speed tests with real-time WPM tracking",
        "Accuracy analytics and per-page performance breakdowns",
        "Zen, Classic, Survival, Speed Run, Story, Code, and Page modes",
        "Code typing practice for common programming languages",
        "Visual themes, ambient soundscapes, and keyboard sound effects",
      ],
      publisher: {
        "@id": `${APP_URL}/#organization`,
      },
    },
  ],
};

const jsonLdMarkup = JSON.stringify(jsonLd).replace(/</g, "\\u003c");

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
        {/* Preconnect to Google Fonts CDN for performance */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* JSON-LD structured data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdMarkup }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-[var(--background)] text-[var(--foreground)]">
        {children}
      </body>
    </html>
  );
}
