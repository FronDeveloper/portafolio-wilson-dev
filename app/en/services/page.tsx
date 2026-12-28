import type { Metadata } from "next";
import SolucionesPage from "@/components/SolucionesPage";
import { alternatesIdioma } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Solutions to launch and grow your business",
  description:
    "Websites, online stores, management systems, AI automations, web platforms and mobile apps, organised around your business stage: start your digital presence, sell online, automate your business or build your own platform or app.",
  alternates: alternatesIdioma("/servicios", "/en/services", "en"),
  openGraph: {
    locale: "en_US",
    url: "/en/services",
    title: "Solutions to launch and grow your business",
    description:
      "Websites, online stores, AI automation, custom systems, platforms and apps for every stage of your business — no jargon.",
  },
};

export default function ServicesPageEn() {
  return <SolucionesPage locale="en" />;
}
