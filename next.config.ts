import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
];

// CSP de producción. En desarrollo se omite para no romper el HMR de Turbopack.
// Los scripts inline son de Next.js; 'unsafe-inline' se mantiene porque el sitio
// no usa nonces (requeriría middleware y renderizado dinámico).
const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'self'",
  "form-action 'self'",
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://connect.facebook.net",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  // Portadas y fondos admiten imágenes por URL (cualquier dominio) y data: (subidas locales).
  "img-src 'self' data: blob: https: http:",
  "connect-src 'self' https://www.google-analytics.com https://region1.google-analytics.com https://www.googletagmanager.com https://connect.facebook.net https://www.facebook.com",
  "frame-src https://www.facebook.com",
].join("; ");

const nextConfig: NextConfig = {
  // Marca el upgrade de seguridad pendiente para que `next upgrade` lo
  // registre (las builds fallan la primera ejecución con SecurityFatalError).
  experimental: {
    agentUpgrade: "security",
    // 404 global con múltiples layouts raíz (app/(es) y app/(en)).
    globalNotFound: true,
  },
  poweredByHeader: false,
  compress: true,
  turbopack: {
    root: process.cwd(),
  },
  async headers() {
    const headers = [...securityHeaders];
    if (process.env.NODE_ENV === "production") {
      headers.push({
        key: "Content-Security-Policy",
        value: contentSecurityPolicy,
      });
    }
    return [{ source: "/(.*)", headers }];
  },
  async redirects() {
    // VentaChat AI pasó a llamarse FuzyChat AI, Saberly y Pisarte son los
    // nombres actuales: conservamos las URLs viejas (enlaces compartidos,
    // redes y resultados de búsqueda) con un 308.
    return [
      { source: "/ventachat", destination: "/fuzychat", permanent: true },
      {
        source: "/projects/ventachat-ai",
        destination: "/projects/fuzychat-ai",
        permanent: true,
      },
      {
        source: "/projects/ecommerce",
        destination: "/projects/pisarte",
        permanent: true,
      },
      {
        source: "/projects/plataforma-educativa",
        destination: "/projects/saberly",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
