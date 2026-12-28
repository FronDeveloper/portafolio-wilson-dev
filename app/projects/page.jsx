import Navbar from "@/components/Navbar";
import Projects from "@/components/Projects";
import Footer from "@/components/Footer";
import { alternatesIdioma } from "@/lib/i18n";

export const metadata = {
  title: "Casos de éxito y soluciones listas para implementar",
  description:
    "Proyectos reales y soluciones que puedes probar o adaptar a tu negocio: tiendas online, sistemas de gestión, asistentes con IA, plataformas educativas y apps publicadas. Explicados sin tecnicismos.",
  alternates: alternatesIdioma("/projects", "/en/projects", "es"),
  openGraph: {
    url: "/projects",
    title: "Casos de éxito y soluciones listas para implementar",
    description:
      "Proyectos reales y soluciones que puedes probar o adaptar a tu negocio, explicados sin tecnicismos.",
    images: ["/og-indexxel.png"],
  },
};

export default function ProjectsPage() {
  return (
    <main className="min-h-screen text-tinta">
      <Navbar />
      <Projects headingLevel="h1" variante="pagina" />
      <Footer />
    </main>
  );
}
