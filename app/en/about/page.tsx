import type { Metadata } from "next";
import AboutPage from "@/components/AboutPage";
import { alternatesIdioma } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "About Indexxel — Digital launches for entrepreneurs and small businesses",
  description:
    "Indexxel is a digital development team based in Medellín, Colombia. We help entrepreneurs and small businesses launch and grow online: websites, online stores, AI assistants and management systems — with support from idea to launch.",
  alternates: alternatesIdioma("/about", "/en/about", "en"),
  openGraph: {
    locale: "en_US",
    url: "/en/about",
    title: "About Indexxel — Digital launches for entrepreneurs and small businesses",
    description:
      "A digital development team in Medellín helping entrepreneurs and small businesses launch and grow online — no technical barriers.",
    images: ["/og-indexxel.png"],
  },
};

export default function AboutPageEn() {
  return <AboutPage locale="en" />;
}
