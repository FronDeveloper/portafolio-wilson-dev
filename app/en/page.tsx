import type { Metadata } from "next";
import HomePage from "@/components/HomePage";
import { alternatesIdioma } from "@/lib/i18n";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Indexxel — Launch and grow your business online in 2027",
  description:
    "We build your website, online store or AI assistant without you needing to know about technology. Digital launch support for entrepreneurs and small businesses. First assessment within one business day.",
  alternates: alternatesIdioma("/", "/en", "en"),
  openGraph: {
    locale: "en_US",
    url: "/en",
    title: "Indexxel — Launch and grow your business online in 2027",
    description:
      "Websites, online stores and AI assistants for entrepreneurs and small businesses — no tech skills required. First assessment within one business day.",
    siteName: BRAND.name,
    images: [
      {
        url: "/og-indexxel.png",
        width: 1200,
        height: 630,
        alt: `${BRAND.name} — Digital launches for entrepreneurs and small businesses`,
      },
    ],
  },
};

export default function HomeEn() {
  return <HomePage locale="en" />;
}
