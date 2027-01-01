/**
 * Utilidad de cliente para convertir una imagen local (portada o fondo) en
 * una data URL optimizada que se pueda guardar en la base de datos.
 */

export interface OpcionesImagen {
  /** Lado máximo en píxeles (se conserva la proporción). */
  maxLado: number;
  /** Tamaño máximo de la data URL resultante en caracteres. */
  maxChars: number;
}

const TIPOS_ACEPTADOS = /^image\/(png|jpe?g|webp|gif)$/i;
const MAX_ARCHIVO_BYTES = 15 * 1024 * 1024;

async function cargarImagen(file: File): Promise<{
  fuente: CanvasImageSource;
  ancho: number;
  alto: number;
  liberar: () => void;
}> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);
      return {
        fuente: bitmap,
        ancho: bitmap.width,
        alto: bitmap.height,
        liberar: () => bitmap.close(),
      };
    } catch {
      // Algunos formatos/navegadores no soportan createImageBitmap; probamos con <img>.
    }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("No se pudo leer la imagen."));
      el.src = url;
    });
    return {
      fuente: img,
      ancho: img.naturalWidth || img.width,
      alto: img.naturalHeight || img.height,
      liberar: () => URL.revokeObjectURL(url),
    };
  } catch (err) {
    URL.revokeObjectURL(url);
    throw err;
  }
}

export async function comprimirImagen(
  file: File,
  { maxLado, maxChars }: OpcionesImagen
): Promise<string> {
  if (!TIPOS_ACEPTADOS.test(file.type)) {
    throw new Error("Selecciona una imagen PNG, JPG, WebP o GIF.");
  }
  if (file.size > MAX_ARCHIVO_BYTES) {
    throw new Error("La imagen supera los 15 MB. Elige una más liviana.");
  }

  const { fuente, ancho, alto, liberar } = await cargarImagen(file);
  try {
    if (!ancho || !alto) throw new Error("La imagen no tiene dimensiones válidas.");

    let escala = Math.min(1, maxLado / Math.max(ancho, alto));
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Tu navegador no permite procesar imágenes.");

    for (let intento = 0; intento < 5; intento++) {
      canvas.width = Math.max(1, Math.round(ancho * escala));
      canvas.height = Math.max(1, Math.round(alto * escala));
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(fuente, 0, 0, canvas.width, canvas.height);

      for (const calidad of [0.84, 0.74, 0.64, 0.52]) {
        let dataUrl = canvas.toDataURL("image/webp", calidad);
        if (!/^data:image\/(?:png|webp|jpeg);base64,/.test(dataUrl)) {
          dataUrl = canvas.toDataURL("image/jpeg", calidad);
        }
        if (dataUrl.length <= maxChars) return dataUrl;
      }
      escala *= 0.75;
    }
  } finally {
    liberar();
  }
  throw new Error("La imagen es demasiado pesada. Prueba con una más liviana.");
}
