import type { Metadata } from "next";
import LandingPage from "./home-client";
import { HOME_DESCRIPTION, HOME_TITLE, createPageMetadata } from "./seo";

export const metadata: Metadata = createPageMetadata({
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  path: "/",
});

export default function Page() {
  return <LandingPage />;
}
