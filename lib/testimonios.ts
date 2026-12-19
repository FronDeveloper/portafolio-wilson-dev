/**
 * Testimonios aprobados del portafolio.
 *
 * NADA se publica automáticamente: /testimonios envía el texto por correo a
 * Wilson, él revisa el permiso del cliente y solo entonces agrega la entrada
 * aquí, hace commit y despliega.
 *
 * El bloque listo para pegar llega en el mismo correo de notificación.
 */

export type Testimonio = {
  /** Nombre público del cliente (tal como autorizó publicarlo). */
  nombre: string;
  /** Cargo y empresa, si los dio. Ej: "Directora — Fundación FAEBO". */
  cargo?: string;
  /** Texto del testimonio, sin comillas tipográficas adicionales. */
  texto: string;
  /** Id del proyecto relacionado (clave de PROYECTOS_CON_TESTIMONIOS). */
  proyecto?: string;
  /** Fecha de aprobación en formato ISO (YYYY-MM-DD). */
  fecha?: string;
};

/**
 * Proyectos que aceptan testimonio contextual vía /testimonios?proyecto=ID.
 * Solo clientes reales: las demos no se usan para pedir testimonios.
 */
export const PROYECTOS_CON_TESTIMONIOS: Record<
  string,
  { nombre: string; url: string | null }
> = {
  faebo: {
    nombre: "Fundación FAEBO",
    url: "https://fundacionfaebo.com",
  },
};

/**
 * Testimonios ya aprobados.
 * Al agregar uno, verificar: permiso explícito del cliente + texto revisado.
 * Primera entrada publicada: Cenaida Moreno (Fundación FAEBO), 2026-12-18.
 */
export const TESTIMONIOS: Testimonio[] = [
  {
    nombre: "Cenaida Moreno",
    cargo: "Representante legal de Fundación FAEBO",
    texto: "Quiero dar gracias a Dios y a Wilson por el privilegio de contar con su apoyo, por su gran profesionalismo y responsabilidad, por sus aportes e ideas creativas para visibilizar y dar respuesta a una necesidad de FAEBO.\n\nQuedé feliz, y muy satisfecha por el trabajo realizado.\n\nDios te bendiga y prospere todos tus proyectos en gran manera.",
    proyecto: "faebo",
    fecha: "2026-12-18",
  },
];

/** Testimonios de un proyecto concreto (o todos si no se indica). */
export function testimoniosDe(proyecto?: string | null): Testimonio[] {
  if (!proyecto) return TESTIMONIOS;
  return TESTIMONIOS.filter((t) => t.proyecto === proyecto);
}
