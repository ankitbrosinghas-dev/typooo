import type { Metadata } from "next";
import TypingTestPage from "./test-client";
import { TEST_DESCRIPTION, TEST_TITLE, createPageMetadata } from "../seo";

export const metadata: Metadata = createPageMetadata({
  title: TEST_TITLE,
  description: TEST_DESCRIPTION,
  path: "/test",
});

export default function Page() {
  return <TypingTestPage />;
}
