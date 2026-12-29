/**
 * Identidad del panel: owner (Wilson, PANEL_PASSWORD) o colaborador
 * (cuenta propia en usuarios_panel, solo proyectos asignados).
 *
 * `panelAuthed` sigue siendo SOLO owner: CRM, leads, propuestas, pagos y
 * datos de cobro quedan fuera del alcance del colaborador por defecto.
 * Las APIs de proyectos usan `obtenerIdentidad` y verifican además la
 * asignación proyecto↔colaborador en el servidor.
 */

import crypto from "node:crypto";
import { PANEL_COOKIE, PANEL_MAX_AGE, isValidPanelToken } from "./proposal";
import {
  hayBaseDeDatos,
  obtenerUsuarioPorId,
  type UsuarioPanel,
} from "./proyectos-db";

export { PANEL_COOKIE, PANEL_MAX_AGE };

export function readPanelCookie(request: Request): string | null {
  const raw = request.headers.get("cookie") || "";
  for (const part of raw.split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name === PANEL_COOKIE) return rest.join("=");
  }
  return null;
}

/** Solo owner (token legado de PANEL_PASSWORD). */
export function panelAuthed(request: Request): boolean {
  return isValidPanelToken(readPanelCookie(request));
}

export interface IdentidadPanel {
  rol: "owner" | "colaborador";
  usuarioId: string | null;
  usuario: UsuarioPanel | null;
}

export const OWNER_IDENTIDAD: IdentidadPanel = {
  rol: "owner",
  usuarioId: null,
  usuario: null,
};

function secretoSesion(): string {
  return process.env.PANEL_PASSWORD || process.env.DIAGNOSTICS_KEY || "";
}

function firmar(payloadB64: string): string {
  return crypto
    .createHmac("sha256", `indexxel-panel-v2::${secretoSesion()}`)
    .update(payloadB64)
    .digest("hex");
}

/** Token de sesión para un colaborador (mismo cookie, vigencia 7 días). */
export function firmarTokenColaborador(usuarioId: string): string | null {
  if (!secretoSesion()) return null;
  const payload = Buffer.from(
    JSON.stringify({
      uid: usuarioId,
      rol: "colaborador",
      exp: Date.now() + PANEL_MAX_AGE * 1000,
    })
  ).toString("base64url");
  return `colab.${payload}.${firmar(payload)}`;
}

function leerUsuarioDeTokenColaborador(token: string | null): string | null {
  if (!token || !token.startsWith("colab.") || !secretoSesion()) return null;
  const partes = token.split(".");
  if (partes.length !== 3) return null;
  const [, payload, sig] = partes;
  const esperado = firmar(payload);
  const a = Buffer.from(sig);
  const b = Buffer.from(esperado);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (data.rol !== "colaborador" || typeof data.uid !== "string") return null;
    if (!data.exp || Date.now() > Number(data.exp)) return null;
    return data.uid;
  } catch {
    return null;
  }
}

/** Identidad completa desde la cookie. null = sin sesión válida. */
export async function obtenerIdentidad(
  request: Request
): Promise<IdentidadPanel | null> {
  const token = readPanelCookie(request);
  if (isValidPanelToken(token)) return OWNER_IDENTIDAD;

  const uid = leerUsuarioDeTokenColaborador(token);
  if (!uid || !hayBaseDeDatos()) return null;
  const usuario = await obtenerUsuarioPorId(uid);
  if (!usuario || !usuario.activo || usuario.rol !== "colaborador") return null;
  return { rol: "colaborador", usuarioId: usuario.id, usuario };
}
