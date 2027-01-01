"use client";

/**
 * Error boundary global (app/global-error.tsx).
 * Última red de seguridad: reemplaza el <html> cuando falla el layout raíz.
 */

export default function ErrorGlobal({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="es">
      <body style={{ margin: 0, fontFamily: "Arial, sans-serif", background: "#F4F7FB" }}>
        <main
          style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px",
          }}
        >
          <div
            style={{
              width: "100%",
              maxWidth: "420px",
              background: "#FFFFFF",
              border: "1px solid #D8E1EC",
              borderRadius: "16px",
              padding: "32px",
              textAlign: "center",
              color: "#0F294E",
            }}
          >
            <h1 style={{ fontSize: "18px", margin: "0 0 8px" }}>
              No se pudo cargar Indexxel
            </h1>
            <p style={{ fontSize: "14px", color: "#52657E", lineHeight: 1.5 }}>
              Ocurrió un error inesperado. Recarga la página para continuar.
            </p>
            <button
              type="button"
              onClick={reset}
              style={{
                marginTop: "20px",
                background: "#1D4ED8",
                color: "#FFFFFF",
                border: "none",
                borderRadius: "12px",
                padding: "10px 20px",
                fontSize: "14px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Reintentar
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}
