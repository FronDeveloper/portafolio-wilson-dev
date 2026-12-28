import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Projects from "@/components/Projects";
import Footer from "@/components/Footer";
import { alternatesIdioma } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Success stories and solutions ready to implement",
  description:
    "Real projects and solutions you can try or adapt to your business: online stores, management systems, AI assistants, school platforms and published apps — explained without jargon.",
  alternates: alternatesIdioma("/projects", "/en/projects", "en"),
  openGraph: {
    locale: "en_US",
    url: "/en/projects",
    title: "Success stories and solutions ready to implement",
    description:
      "Real projects and solutions you can try or adapt to your business — explained without jargon.",
  },
};

export default function ProjectsPageEn() {
  return (
    <main className="min-h-screen text-tinta">
      <Navbar locale="en" />
      <Projects headingLevel="h1" variante="pagina" locale="en" />
      <Footer locale="en" />
    </main>
  );
}
