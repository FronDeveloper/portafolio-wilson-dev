// Metadata de /cotizar — página clave de conversión.
// El page.jsx es client component, por eso la metadata vive aquí.
export const metadata = {
  title: "Cotiza tu proyecto — Primera orientación en 24h hábiles",
  description:
    "Cotiza tu landing page, tienda online o sistema a medida con Indexxel. Recibe una primera orientación sobre alcance, tiempo e inversión en menos de 24 horas hábiles. La cotización definitiva se prepara después de conocer tus necesidades.",
  keywords: [
    "cotización página web colombia",
    "cuánto cuesta una página web",
    "cotizar desarrollo software colombia",
    "presupuesto tienda online colombia",
  ],
  alternates: { canonical: "/cotizar" },
  openGraph: {
    images: ["/og-indexxel.png"],
    title: "Cotiza tu proyecto — Primera orientación en 24h hábiles",
    description:
      "Landing, e-commerce o sistema a medida: recibe una primera orientación sobre alcance, tiempo e inversión en menos de 24 horas hábiles. Sin compromiso.",
    url: "/cotizar",
  },
};

export default function CotizarLayout({ children }) {
  return children;
}
