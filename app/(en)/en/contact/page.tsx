import type { Metadata } from "next";
import ContactoPage from "@/components/ContactoPage";
import { alternatesIdioma } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Contact — Tell us what you want to launch or grow",
  description:
    "Tell us what you want to launch or grow: a website, an online store, an AI assistant, a management system, a platform or an app. No jargon, reply within one business day.",
  alternates: alternatesIdioma("/contact", "/en/contact", "en"),
  openGraph: {
    locale: "en_US",
    url: "/en/contact",
    title: "Contact — Tell us what you want to launch or grow",
    description:
      "Website, online store, AI assistant or management system. Reply within one business day, no obligation.",
    images: ["/og-indexxel.png"],
  },
};

export default function ContactPageEn() {
  return <ContactoPage locale="en" />;
}
