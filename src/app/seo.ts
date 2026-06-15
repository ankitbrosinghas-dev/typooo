import type { Metadata } from "next";

export const SITE_URL = "https://typooo-seven.vercel.app";
export const SITE_NAME = "Typooo";
export const DEFAULT_OG_IMAGE = "/scroll-bg-poster.jpg";

export const HOME_TITLE = "Typooo - Free Online Typing Test | Improve WPM & Accuracy";
export const HOME_DESCRIPTION =
  "Practice typing speed with a beautiful and immersive typing test. Improve WPM, accuracy, and keyboard skills for free.";

export const TEST_TITLE = "Typing Speed Test - Measure WPM, Accuracy, and Focus | Typooo";
export const TEST_DESCRIPTION =
  "Take a free Typooo typing speed test to measure WPM, accuracy, consistency, and keyboard control in an immersive practice interface.";

type SeoConfig = {
  title: string;
  description: string;
  path: "/" | "/test";
};

export function createPageMetadata({ title, description, path }: SeoConfig): Metadata {
  const url = path === "/" ? SITE_URL : `${SITE_URL}${path}`;

  return {
    title: {
      absolute: title,
    },
    description,
    alternates: {
      canonical: url,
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
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      locale: "en_US",
      type: "website",
      images: [
        {
          url: DEFAULT_OG_IMAGE,
          width: 1920,
          height: 1080,
          alt: "Typooo immersive typing speed test interface",
          type: "image/jpeg",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [
        {
          url: DEFAULT_OG_IMAGE,
          alt: "Typooo immersive typing speed test interface",
        },
      ],
    },
  };
}
