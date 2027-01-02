import HomePage from "@/components/HomePage";
import { alternatesIdioma } from "@/lib/i18n";

export const metadata = {
  alternates: alternatesIdioma("/", "/en", "es"),
  openGraph: {
    url: "/",
  },
};

export default function Home() {
  return <HomePage locale="es" />;
}
