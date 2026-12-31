/**
 * ============================================================
 *  Portal de clientes — persistencia (Postgres)
 *  Wilson Valencia Dev        (SERVER-ONLY)
 * ============================================================
 *  Cada proyecto tiene un token privado y su enlace público es
 *  /proyecto/<token>: ahí el cliente ve avances, hitos y pagos.
 *
 *  ⚠️ OPCIONAL como los leads: sin DATABASE_URL nada se rompe, el
 *  panel simplemente avisa que falta configurar la base de datos.
 *
 *  Las tablas se crean solas en el primer uso.
 * ============================================================
 */

import crypto from "node:crypto";
import type { Pool as PgPool } from "pg";

// ── Estados ──────────────────────────────────────────────────────────────────

export const ESTADOS_PROYECTO = [
  "en_progreso",
  "en_revision",
  "pausado",
  "entregado",
] as const;
export type EstadoProyecto = (typeof ESTADOS_PROYECTO)[number];

export const ETIQUETA_PROYECTO: Record<EstadoProyecto, string> = {
  en_progreso: "En progreso",
  en_revision: "En revisión",
  pausado: "Pausado",
  entregado: "Entregado ✅",
};

export const ESTADOS_HITO = [
  "pendiente",
  "en_curso",
  "en_revision",
  "completado",
] as const;
export type EstadoHito = (typeof ESTADOS_HITO)[number];

export const ETIQUETA_HITO: Record<EstadoHito, string> = {
  pendiente: "Pendiente",
  en_curso: "En curso",
  en_revision: "En revisión",
  completado: "Completado",
};

export const ESTADOS_PAGO = ["pendiente", "pagado"] as const;
export type EstadoPago = (typeof ESTADOS_PAGO)[number];

export const TIPOS_DOCUMENTO = [
  "propuesta",
  "contrato",
  "acta",
  "factura",
  "otro",
] as const;
export type TipoDocumento = (typeof TIPOS_DOCUMENTO)[number];

export const ETIQUETA_DOCUMENTO: Record<TipoDocumento, string> = {
  propuesta: "Propuesta",
  contrato: "Contrato",
  acta: "Acta",
  factura: "Factura",
  otro: "Documento",
};

// ── Tipos ────────────────────────────────────────────────────────────────────

export interface ChecklistItem {
  id: string;
  texto: string;
  hecho: boolean;
}

export interface Hito {
  id: string;
  proyectoId: string;
  titulo: string;
  descripcion: string;
  estado: EstadoHito;
  fecha: string;
  /** Nombre que dejó el cliente al aprobar la etapa (vacío = sin aprobar). */
  aprobadoPor: string;
  aprobadoEn: string;
  /** Subtareas tipo checklist (solo panel interno, no portal cliente). */
  checklist: ChecklistItem[];
  /** Usuario colaborador responsable (vacío = Wilson / sin asignar). */
  asignadoA: string;
  /** Nombre visible del responsable (solo panel interno, no portal cliente). */
  asignadoNombre?: string;
  orden: number;
}

export interface Pago {
  id: string;
  proyectoId: string;
  concepto: string;
  monto: number;
  moneda: string;
  estado: EstadoPago;
  metodo: string;
  linkPago: string;
  vence: string;
  pagadoEn: string;
  orden: number;
}

export interface Documento {
  id: string;
  tipo: TipoDocumento;
  nombre: string;
  url: string;
  fecha: string;
}

export interface Proyecto {
  id: string;
  token: string;
  cliente: string;
  email: string;
  nombre: string;
  descripcion: string;
  tipo: string;
  estado: EstadoProyecto;
  fechaInicio: string;
  fechaEntrega: string;
  valorTotal: number;
  moneda: string;
  creadoEn: string;
  hitos: Hito[];
  pagos: Pago[];
  documentos: Documento[];
  /** Ids de colaboradores con acceso a este proyecto (panel interno). */
  miembroIds: string[];
}

export type RolPanel = "owner" | "colaborador";

export interface UsuarioPanel {
  id: string;
  email: string;
  nombre: string;
  rol: RolPanel;
  activo: boolean;
  creadoEn: string;
}

interface UsuarioConHash extends UsuarioPanel {
  passwordHash: string;
}

export interface ConfigPagos {
  banco: string;
  tipoCuenta: string;
  numeroCuenta: string;
  titular: string;
  nit: string;
  wompiLink: string;
  nota: string;
  actualizadoEn: string;
}

// ── Pool perezoso ────────────────────────────────────────────────────────────

let _pool: PgPool | null = null;
let _poolFailed = false;
let _schemaReady = false;

function connectionString(): string | null {
  return process.env.DATABASE_URL || null;
}

export function hayBaseDeDatos(): boolean {
  return !!connectionString();
}

export async function getPool(): Promise<PgPool | null> {
  const conn = connectionString();
  if (!conn) return null;
  if (_poolFailed) return null;
  if (_pool) return _pool;
  try {
    const { Pool } = await import("pg");
    // Neon/Supabase exigen SSL; Postgres local (Docker) no lo soporta.
    const local = /localhost|127\.0\.0\.1|sslmode=disable/.test(conn);
    _pool = new Pool({
      connectionString: conn,
      ssl: local ? undefined : { rejectUnauthorized: false },
      max: 3,
      connectionTimeoutMillis: 8000,
    });
    return _pool;
  } catch (err) {
    console.error("[Proyectos] No se pudo inicializar Postgres:", err);
    _poolFailed = true;
    return null;
  }
}

export async function ensureSchema(pool: PgPool): Promise<void> {
  if (_schemaReady) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS proyectos (
      id BIGSERIAL PRIMARY KEY,
      token TEXT UNIQUE NOT NULL,
      cliente TEXT NOT NULL,
      email TEXT NOT NULL DEFAULT '',
      nombre TEXT NOT NULL,
      descripcion TEXT NOT NULL DEFAULT '',
      tipo TEXT NOT NULL DEFAULT '',
      estado TEXT NOT NULL DEFAULT 'en_progreso',
      fecha_inicio TEXT NOT NULL DEFAULT '',
      fecha_entrega TEXT NOT NULL DEFAULT '',
      valor_total BIGINT NOT NULL DEFAULT 0,
      moneda TEXT NOT NULL DEFAULT 'COP',
      documentos JSONB NOT NULL DEFAULT '[]'::jsonb,
      creado_en TIMESTAMPTZ NOT NULL DEFAULT now()
    );

    CREATE TABLE IF NOT EXISTS hitos (
      id BIGSERIAL PRIMARY KEY,
      proyecto_id BIGINT NOT NULL REFERENCES proyectos(id) ON DELETE CASCADE,
      titulo TEXT NOT NULL,
      descripcion TEXT NOT NULL DEFAULT '',
      estado TEXT NOT NULL DEFAULT 'pendiente',
      fecha TEXT NOT NULL DEFAULT '',
      aprobado_por TEXT NOT NULL DEFAULT '',
      aprobado_en TIMESTAMPTZ,
      orden INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS pagos (
      id BIGSERIAL PRIMARY KEY,
      proyecto_id BIGINT NOT NULL REFERENCES proyectos(id) ON DELETE CASCADE,
      concepto TEXT NOT NULL,
      monto BIGINT NOT NULL DEFAULT 0,
      moneda TEXT NOT NULL DEFAULT 'COP',
      estado TEXT NOT NULL DEFAULT 'pendiente',
      metodo TEXT NOT NULL DEFAULT '',
      link_pago TEXT NOT NULL DEFAULT '',
      vence TEXT NOT NULL DEFAULT '',
      pagado_en TIMESTAMPTZ,
      orden INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS config_pagos (
      id INTEGER PRIMARY KEY DEFAULT 1,
      banco TEXT NOT NULL DEFAULT '',
      tipo_cuenta TEXT NOT NULL DEFAULT '',
      numero_cuenta TEXT NOT NULL DEFAULT '',
      titular TEXT NOT NULL DEFAULT '',
      nit TEXT NOT NULL DEFAULT '',
      wompi_link TEXT NOT NULL DEFAULT '',
      nota TEXT NOT NULL DEFAULT '',
      actualizado_en TIMESTAMPTZ NOT NULL DEFAULT now()
    );

    CREATE INDEX IF NOT EXISTS hitos_proyecto_idx ON hitos (proyecto_id, orden);
    CREATE INDEX IF NOT EXISTS pagos_proyecto_idx ON pagos (proyecto_id, orden);

    -- Usuarios del panel (owner = Wilson por PANEL_PASSWORD; colaboradores con cuenta propia).
    CREATE TABLE IF NOT EXISTS usuarios_panel (
      id BIGSERIAL PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      nombre TEXT NOT NULL DEFAULT '',
      password_hash TEXT NOT NULL DEFAULT '',
      rol TEXT NOT NULL DEFAULT 'colaborador',
      activo BOOLEAN NOT NULL DEFAULT true,
      creado_en TIMESTAMPTZ NOT NULL DEFAULT now()
    );

    -- Colaboradores asignados a cada proyecto (el owner siempre tiene acceso total).
    CREATE TABLE IF NOT EXISTS miembros_proyecto (
      proyecto_id BIGINT NOT NULL REFERENCES proyectos(id) ON DELETE CASCADE,
      usuario_id BIGINT NOT NULL REFERENCES usuarios_panel(id) ON DELETE CASCADE,
      asignado_en TIMESTAMPTZ NOT NULL DEFAULT now(),
      PRIMARY KEY (proyecto_id, usuario_id)
    );
    CREATE INDEX IF NOT EXISTS miembros_usuario_idx ON miembros_proyecto (usuario_id);

    -- Migración para bases creadas antes de la aprobación del cliente.
    ALTER TABLE hitos ADD COLUMN IF NOT EXISTS aprobado_por TEXT NOT NULL DEFAULT '';
    ALTER TABLE hitos ADD COLUMN IF NOT EXISTS aprobado_en TIMESTAMPTZ;

    -- Migración para bases creadas antes de los documentos del proyecto.
    ALTER TABLE proyectos ADD COLUMN IF NOT EXISTS documentos JSONB NOT NULL DEFAULT '[]'::jsonb;

    -- Migración para bases creadas antes de asignar responsables a los hitos.
    ALTER TABLE hitos ADD COLUMN IF NOT EXISTS asignado_a BIGINT REFERENCES usuarios_panel(id) ON DELETE SET NULL;

    -- Invitación por correo: token hasheado para activar la cuenta (72 h).
    ALTER TABLE usuarios_panel ADD COLUMN IF NOT EXISTS setup_token_hash TEXT NOT NULL DEFAULT '';
    ALTER TABLE usuarios_panel ADD COLUMN IF NOT EXISTS setup_expira TIMESTAMPTZ;

    -- Checklist de subtareas por hito (JSONB: [{id, texto, hecho}]).
    ALTER TABLE hitos ADD COLUMN IF NOT EXISTS checklist JSONB NOT NULL DEFAULT '[]'::jsonb;
  `);
  _schemaReady = true;
}

function nuevoToken(): string {
  return crypto.randomBytes(18).toString("base64url");
}

function idsMiembros(ids?: string[] | null): string[] {
  if (!Array.isArray(ids)) return [];
  const vistos = new Set<string>();
  for (const raw of ids) {
    const s = String(raw || "").trim();
    if (/^\d+$/.test(s)) vistos.add(s);
  }
  return [...vistos];
}

function asignadoId(v?: string | null): number | null {
  const s = String(v || "").trim();
  return /^\d+$/.test(s) ? Number(s) : null;
}

/** Normaliza un checklist entrante (máx. 50 ítems, texto recortado). */
export function sanitizarChecklist(v: unknown): ChecklistItem[] {
  if (!Array.isArray(v)) return [];
  const salida: ChecklistItem[] = [];
  for (const crudo of v) {
    if (!crudo || typeof crudo !== "object") continue;
    const item = crudo as Record<string, unknown>;
    const texto = String(item.texto || "").replace(/\s+/g, " ").trim().slice(0, 200);
    if (!texto) continue;
    const idCrudo = String(item.id || "").trim().slice(0, 40);
    salida.push({
      id: idCrudo || crypto.randomBytes(6).toString("hex"),
      texto,
      hecho: item.hecho === true,
    });
    if (salida.length >= 50) break;
  }
  return salida;
}

// ── Mapeadores ───────────────────────────────────────────────────────────────

function mapHito(r: Record<string, unknown>): Hito {
  const estado = String(r.estado) as EstadoHito;
  return {
    id: String(r.id),
    proyectoId: String(r.proyecto_id),
    titulo: String(r.titulo || ""),
    descripcion: String(r.descripcion || ""),
    estado: ESTADOS_HITO.includes(estado) ? estado : "pendiente",
    fecha: String(r.fecha || ""),
    aprobadoPor: String(r.aprobado_por || ""),
    aprobadoEn: r.aprobado_en
      ? new Date(r.aprobado_en as string).toISOString()
      : "",
    asignadoA: r.asignado_a ? String(r.asignado_a) : "",
    asignadoNombre: r.asignado_nombre ? String(r.asignado_nombre) : undefined,
    checklist: sanitizarChecklist(
      Array.isArray(r.checklist)
        ? r.checklist
        : (() => {
            try {
              return JSON.parse(String(r.checklist || "[]"));
            } catch {
              return [];
            }
          })()
    ),
    orden: Number(r.orden) || 0,
  };
}

function mapPago(r: Record<string, unknown>): Pago {
  const estado = String(r.estado) as EstadoPago;
  return {
    id: String(r.id),
    proyectoId: String(r.proyecto_id),
    concepto: String(r.concepto || ""),
    monto: Number(r.monto) || 0,
    moneda: String(r.moneda || "COP"),
    estado: ESTADOS_PAGO.includes(estado) ? estado : "pendiente",
    metodo: String(r.metodo || ""),
    linkPago: String(r.link_pago || ""),
    vence: String(r.vence || ""),
    pagadoEn: r.pagado_en ? new Date(r.pagado_en as string).toISOString() : "",
    orden: Number(r.orden) || 0,
  };
}

function urlDocumento(v: unknown): string {
  const s = typeof v === "string" ? v.trim().slice(0, 1000) : "";
  return /^https?:\/\//i.test(s) ? s : "";
}

function mapDocumentos(raw: unknown): Documento[] {
  let valor = raw;
  if (typeof valor === "string") {
    try {
      valor = JSON.parse(valor);
    } catch {
      return [];
    }
  }
  if (!Array.isArray(valor)) return [];
  const docs: Documento[] = [];
  for (const item of valor) {
    if (!item || typeof item !== "object") continue;
    const r = item as Record<string, unknown>;
    const url = urlDocumento(r.url);
    const nombre = String(r.nombre || "").trim().slice(0, 160);
    if (!url || !nombre) continue;
    const tipo = TIPOS_DOCUMENTO.includes(r.tipo as TipoDocumento)
      ? (r.tipo as TipoDocumento)
      : "otro";
    docs.push({
      id: String(r.id || "") || crypto.randomBytes(4).toString("hex"),
      tipo,
      nombre,
      url,
      fecha: /^\d{4}-\d{2}-\d{2}$/.test(String(r.fecha || ""))
        ? String(r.fecha)
        : "",
    });
  }
  return docs.slice(0, 80);
}

function mapProyecto(r: Record<string, unknown>): Proyecto {
  const estado = String(r.estado) as EstadoProyecto;
  return {
    id: String(r.id),
    token: String(r.token || ""),
    cliente: String(r.cliente || ""),
    email: String(r.email || ""),
    nombre: String(r.nombre || ""),
    descripcion: String(r.descripcion || ""),
    tipo: String(r.tipo || ""),
    estado: ESTADOS_PROYECTO.includes(estado) ? estado : "en_progreso",
    fechaInicio: String(r.fecha_inicio || ""),
    fechaEntrega: String(r.fecha_entrega || ""),
    valorTotal: Number(r.valor_total) || 0,
    moneda: String(r.moneda || "COP"),
    creadoEn: new Date(r.creado_en as string).toISOString(),
    hitos: [],
    pagos: [],
    documentos: mapDocumentos(r.documentos),
    miembroIds: [],
  };
}

// ── Proyectos ────────────────────────────────────────────────────────────────

export interface ProyectoInput {
  cliente: string;
  email?: string;
  nombre: string;
  descripcion?: string;
  tipo?: string;
  estado?: EstadoProyecto;
  fechaInicio?: string;
  fechaEntrega?: string;
  valorTotal?: number;
  moneda?: string;
  /** Colaboradores asignados (solo panel; en PATCH reemplaza el conjunto si viene). */
  miembroIds?: string[];
}

export async function crearProyecto(
  data: ProyectoInput
): Promise<{ id: string; token: string } | null> {
  try {
    const pool = await getPool();
    if (!pool) return null;
    await ensureSchema(pool);
    const token = nuevoToken();
    const { rows } = await pool.query(
      `INSERT INTO proyectos
        (token, cliente, email, nombre, descripcion, tipo, estado, fecha_inicio, fecha_entrega, valor_total, moneda)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
       RETURNING id, token`,
      [
        token,
        data.cliente.slice(0, 120),
        (data.email || "").slice(0, 160),
        data.nombre.slice(0, 160),
        (data.descripcion || "").slice(0, 3000),
        (data.tipo || "").slice(0, 60),
        data.estado && ESTADOS_PROYECTO.includes(data.estado)
          ? data.estado
          : "en_progreso",
        (data.fechaInicio || "").slice(0, 10),
        (data.fechaEntrega || "").slice(0, 10),
        Math.max(0, Math.round(data.valorTotal || 0)),
        (data.moneda || "COP").slice(0, 3).toUpperCase(),
      ]
    );
    const id = String(rows[0].id);
    for (const uid of idsMiembros(data.miembroIds)) {
      await pool.query(
        `INSERT INTO miembros_proyecto (proyecto_id, usuario_id) VALUES ($1,$2)
         ON CONFLICT DO NOTHING`,
        [id, uid]
      );
    }
    return { id, token: String(rows[0].token) };
  } catch (err) {
    console.error("[Proyectos] Error al crear proyecto:", err);
    return null;
  }
}

async function adjuntarHitosYPagos(
  pool: PgPool,
  proyectos: Proyecto[]
): Promise<Proyecto[]> {
  if (proyectos.length === 0) return proyectos;
  const ids = proyectos.map((p) => Number(p.id));
  const [hitosRes, pagosRes, miembrosRes] = await Promise.all([
    pool.query(
      `SELECT h.id, h.proyecto_id, h.titulo, h.descripcion, h.estado, h.fecha,
              h.aprobado_por, h.aprobado_en, h.asignado_a, u.nombre AS asignado_nombre, h.checklist, h.orden
       FROM hitos h
       LEFT JOIN usuarios_panel u ON u.id = h.asignado_a
       WHERE h.proyecto_id = ANY($1::bigint[]) ORDER BY h.orden, h.id`,
      [ids]
    ),
    pool.query(
      `SELECT id, proyecto_id, concepto, monto, moneda, estado, metodo,
              link_pago, vence, pagado_en, orden
       FROM pagos WHERE proyecto_id = ANY($1::bigint[]) ORDER BY orden, id`,
      [ids]
    ),
    pool.query(
      `SELECT proyecto_id, usuario_id FROM miembros_proyecto
       WHERE proyecto_id = ANY($1::bigint[])`,
      [ids]
    ),
  ]);
  const hitos = hitosRes.rows.map(mapHito);
  const pagos = pagosRes.rows.map(mapPago);
  for (const p of proyectos) {
    p.hitos = hitos.filter((h) => h.proyectoId === p.id);
    p.pagos = pagos.filter((x) => x.proyectoId === p.id);
    p.miembroIds = miembrosRes.rows
      .filter((r) => String(r.proyecto_id) === p.id)
      .map((r) => String(r.usuario_id));
  }
  return proyectos;
}

/** Lista proyectos del panel. Con usuarioId (colaborador) solo los asignados. */
export async function listarProyectos(
  usuarioId?: string | null
): Promise<Proyecto[] | null> {
  try {
    const pool = await getPool();
    if (!pool) return null;
    await ensureSchema(pool);
    const { rows } = usuarioId
      ? await pool.query(
          `SELECT p.id, p.token, p.cliente, p.email, p.nombre, p.descripcion, p.tipo, p.estado,
                  p.fecha_inicio, p.fecha_entrega, p.valor_total, p.moneda, p.documentos, p.creado_en
           FROM proyectos p
           JOIN miembros_proyecto m
             ON m.proyecto_id = p.id AND m.usuario_id = $1
           ORDER BY p.creado_en DESC`,
          [usuarioId]
        )
      : await pool.query(
          `SELECT id, token, cliente, email, nombre, descripcion, tipo, estado,
                  fecha_inicio, fecha_entrega, valor_total, moneda, documentos, creado_en
           FROM proyectos ORDER BY creado_en DESC`
        );
    return adjuntarHitosYPagos(pool, rows.map(mapProyecto));
  } catch (err) {
    console.error("[Proyectos] Error al listar:", err);
    return null;
  }
}

/** Proyecto por token (página pública del cliente). */
export async function obtenerProyectoPorToken(
  token: string
): Promise<Proyecto | null> {
  try {
    const pool = await getPool();
    if (!pool) return null;
    await ensureSchema(pool);
    const { rows } = await pool.query(
      `SELECT id, token, cliente, email, nombre, descripcion, tipo, estado,
              fecha_inicio, fecha_entrega, valor_total, moneda, documentos, creado_en
       FROM proyectos WHERE token = $1 LIMIT 1`,
      [token]
    );
    if (rows.length === 0) return null;
    const proyecto = (await adjuntarHitosYPagos(pool, [mapProyecto(rows[0])]))[0];
    // El portal del cliente no expone equipo interno ni responsables.
    proyecto.miembroIds = [];
    for (const h of proyecto.hitos) {
      h.asignadoA = "";
      h.asignadoNombre = undefined;
      h.checklist = [];
    }
    return proyecto;
  } catch (err) {
    console.error("[Proyectos] Error al buscar por token:", err);
    return null;
  }
}

export async function actualizarProyecto(
  id: number,
  data: ProyectoInput
): Promise<boolean | null> {
  try {
    const pool = await getPool();
    if (!pool) return null;
    await ensureSchema(pool);
    const { rowCount } = await pool.query(
      `UPDATE proyectos SET
        cliente=$2, email=$3, nombre=$4, descripcion=$5, tipo=$6, estado=$7,
        fecha_inicio=$8, fecha_entrega=$9, valor_total=$10, moneda=$11
       WHERE id=$1`,
      [
        id,
        data.cliente.slice(0, 120),
        (data.email || "").slice(0, 160),
        data.nombre.slice(0, 160),
        (data.descripcion || "").slice(0, 3000),
        (data.tipo || "").slice(0, 60),
        data.estado && ESTADOS_PROYECTO.includes(data.estado)
          ? data.estado
          : "en_progreso",
        (data.fechaInicio || "").slice(0, 10),
        (data.fechaEntrega || "").slice(0, 10),
        Math.max(0, Math.round(data.valorTotal || 0)),
        (data.moneda || "COP").slice(0, 3).toUpperCase(),
      ]
    );
    if ((rowCount ?? 0) > 0 && data.miembroIds !== undefined) {
      await pool.query(
        `DELETE FROM miembros_proyecto WHERE proyecto_id=$1`,
        [id]
      );
      for (const uid of idsMiembros(data.miembroIds)) {
        await pool.query(
          `INSERT INTO miembros_proyecto (proyecto_id, usuario_id) VALUES ($1,$2)
           ON CONFLICT DO NOTHING`,
          [id, uid]
        );
      }
    }
    return (rowCount ?? 0) > 0;
  } catch (err) {
    console.error("[Proyectos] Error al actualizar:", err);
    return false;
  }
}

export async function eliminarProyecto(id: number): Promise<boolean | null> {
  try {
    const pool = await getPool();
    if (!pool) return null;
    await ensureSchema(pool);
    const { rowCount } = await pool.query(
      `DELETE FROM proyectos WHERE id=$1`,
      [id]
    );
    return (rowCount ?? 0) > 0;
  } catch (err) {
    console.error("[Proyectos] Error al eliminar:", err);
    return false;
  }
}

// ── Documentos del proyecto ──────────────────────────────────────────────────

export interface DocumentoInput {
  tipo?: string;
  nombre: string;
  url: string;
  fecha?: string;
}

const MAX_DOCUMENTOS = 80;

/**
 * Agrega un documento (propuesta, contrato, acta, factura…) al portal del
 * proyecto. Solo guarda enlaces http(s): el archivo vive en Drive, Dropbox
 * o el repositorio documental del cliente, nunca en la base de datos.
 */
export async function agregarDocumento(
  proyectoId: number,
  data: DocumentoInput
): Promise<Documento | "no_encontrado" | "limite" | null> {
  try {
    const pool = await getPool();
    if (!pool) return null;
    await ensureSchema(pool);
    const url = urlDocumento(data.url);
    const nombre = (data.nombre || "").replace(/\s+/g, " ").trim().slice(0, 160);
    if (!url || !nombre) return null;
    const tipo = TIPOS_DOCUMENTO.includes(data.tipo as TipoDocumento)
      ? (data.tipo as TipoDocumento)
      : "otro";
    const fecha = /^\d{4}-\d{2}-\d{2}$/.test(data.fecha || "")
      ? (data.fecha as string)
      : "";

    const { rows } = await pool.query(
      `SELECT documentos FROM proyectos WHERE id=$1 LIMIT 1`,
      [proyectoId]
    );
    if (rows.length === 0) return "no_encontrado";
    const docs = mapDocumentos(rows[0].documentos);
    if (docs.length >= MAX_DOCUMENTOS) return "limite";

    const nuevo: Documento = {
      id: crypto.randomBytes(6).toString("hex"),
      tipo,
      nombre,
      url,
      fecha,
    };
    const { rowCount } = await pool.query(
      `UPDATE proyectos SET documentos=$2::jsonb WHERE id=$1`,
      [proyectoId, JSON.stringify([...docs, nuevo])]
    );
    return (rowCount ?? 0) > 0 ? nuevo : "no_encontrado";
  } catch (err) {
    console.error("[Proyectos] Error al agregar documento:", err);
    return null;
  }
}

export async function eliminarDocumento(
  proyectoId: number,
  documentoId: string
): Promise<boolean | null> {
  try {
    const pool = await getPool();
    if (!pool) return null;
    await ensureSchema(pool);
    const id = (documentoId || "").trim().slice(0, 80);
    if (!id) return false;

    const { rows } = await pool.query(
      `SELECT documentos FROM proyectos WHERE id=$1 LIMIT 1`,
      [proyectoId]
    );
    if (rows.length === 0) return false;
    const docs = mapDocumentos(rows[0].documentos);
    const restantes = docs.filter((d) => d.id !== id);
    if (restantes.length === docs.length) return false;

    const { rowCount } = await pool.query(
      `UPDATE proyectos SET documentos=$2::jsonb WHERE id=$1`,
      [proyectoId, JSON.stringify(restantes)]
    );
    return (rowCount ?? 0) > 0;
  } catch (err) {
    console.error("[Proyectos] Error al eliminar documento:", err);
    return false;
  }
}

// ── Hitos ────────────────────────────────────────────────────────────────────

export interface HitoInput {
  titulo: string;
  descripcion?: string;
  estado?: EstadoHito;
  fecha?: string;
  /** Colaborador responsable (vacío = Wilson / sin asignar). */
  asignadoA?: string;
  /** Subtareas; si viene undefined se conserva el actual (en PATCH). */
  checklist?: ChecklistItem[];
}

export async function crearHito(
  proyectoId: number,
  data: HitoInput
): Promise<string | null> {
  try {
    const pool = await getPool();
    if (!pool) return null;
    await ensureSchema(pool);
    const { rows } = await pool.query(
      `INSERT INTO hitos (proyecto_id, titulo, descripcion, estado, fecha, orden, asignado_a, checklist)
       VALUES ($1,$2,$3,$4,$5,
         COALESCE((SELECT MAX(orden)+1 FROM hitos WHERE proyecto_id=$1), 0), $6, $7::jsonb)
       RETURNING id`,
      [
        proyectoId,
        data.titulo.slice(0, 160),
        (data.descripcion || "").slice(0, 1000),
        data.estado && ESTADOS_HITO.includes(data.estado)
          ? data.estado
          : "pendiente",
        (data.fecha || "").slice(0, 10),
        asignadoId(data.asignadoA),
        JSON.stringify(sanitizarChecklist(data.checklist)),
      ]
    );
    return String(rows[0].id);
  } catch (err) {
    console.error("[Proyectos] Error al crear hito:", err);
    return null;
  }
}

export async function actualizarHito(
  id: number,
  data: HitoInput
): Promise<boolean | null> {
  try {
    const pool = await getPool();
    if (!pool) return null;
    await ensureSchema(pool);
    const estado = data.estado && ESTADOS_HITO.includes(data.estado)
      ? data.estado
      : "pendiente";
    const { rowCount } = await pool.query(
      // Si la etapa deja de estar completada, la aprobación del cliente ya no aplica.
      `UPDATE hitos SET titulo=$2, descripcion=$3, estado=$4, fecha=$5,
         aprobado_por = CASE WHEN $4 = 'completado' THEN aprobado_por ELSE '' END,
         aprobado_en = CASE WHEN $4 = 'completado' THEN aprobado_en ELSE NULL END,
         asignado_a = $6,
         checklist = CASE WHEN $7::jsonb IS NULL THEN checklist ELSE $7::jsonb END
       WHERE id=$1`,
      [
        id,
        data.titulo.slice(0, 160),
        (data.descripcion || "").slice(0, 1000),
        estado,
        (data.fecha || "").slice(0, 10),
        asignadoId(data.asignadoA),
        data.checklist === undefined
          ? null
          : JSON.stringify(sanitizarChecklist(data.checklist)),
      ]
    );
    return (rowCount ?? 0) > 0;
  } catch (err) {
    console.error("[Proyectos] Error al actualizar hito:", err);
    return false;
  }
}

export async function eliminarHito(id: number): Promise<boolean | null> {
  try {
    const pool = await getPool();
    if (!pool) return null;
    await ensureSchema(pool);
    const { rowCount } = await pool.query(`DELETE FROM hitos WHERE id=$1`, [id]);
    return (rowCount ?? 0) > 0;
  } catch (err) {
    console.error("[Proyectos] Error al eliminar hito:", err);
    return false;
  }
}

export type ResultadoAprobacion =
  | { estado: "ok"; proyecto: string; hito: string; cliente: string }
  | { estado: "ya_aprobado" }
  | { estado: "no_encontrado" }
  | { estado: "no_completado" }
  | { estado: "sin_db" }
  | { estado: "error" };

/**
 * El cliente aprueba una etapa ya completada desde su enlace privado.
 * El token del proyecto es la única credencial; solo se aprueba lo que
 * Indexxel marcó como completado y una sola vez.
 */
export async function aprobarHitoPorToken(
  token: string,
  hitoId: number,
  nombre: string
): Promise<ResultadoAprobacion> {
  try {
    const pool = await getPool();
    if (!pool) return { estado: "sin_db" };
    await ensureSchema(pool);

    const { rows } = await pool.query(
      `SELECT h.id, h.titulo, h.estado, h.aprobado_en, p.nombre AS proyecto
       FROM hitos h
       JOIN proyectos p ON p.id = h.proyecto_id
       WHERE p.token = $1 AND h.id = $2
       LIMIT 1`,
      [token, hitoId]
    );
    if (rows.length === 0) return { estado: "no_encontrado" };

    const fila = rows[0];
    if (String(fila.estado) !== "completado") return { estado: "no_completado" };
    if (fila.aprobado_en) return { estado: "ya_aprobado" };

    const cliente = nombre.replace(/\s+/g, " ").trim().slice(0, 80);
    const { rowCount } = await pool.query(
      `UPDATE hitos SET aprobado_por=$2, aprobado_en=now()
       WHERE id=$1 AND aprobado_en IS NULL`,
      [hitoId, cliente]
    );
    if ((rowCount ?? 0) === 0) return { estado: "ya_aprobado" };

    return {
      estado: "ok",
      proyecto: String(fila.proyecto || ""),
      hito: String(fila.titulo || ""),
      cliente,
    };
  } catch (err) {
    console.error("[Proyectos] Error al aprobar hito:", err);
    return { estado: "error" };
  }
}

// ── Pagos ────────────────────────────────────────────────────────────────────

export interface PagoInput {
  concepto: string;
  monto: number;
  moneda?: string;
  estado?: EstadoPago;
  metodo?: string;
  linkPago?: string;
  vence?: string;
}

export async function crearPago(
  proyectoId: number,
  data: PagoInput
): Promise<string | null> {
  try {
    const pool = await getPool();
    if (!pool) return null;
    await ensureSchema(pool);
    const estado: EstadoPago = data.estado === "pagado" ? "pagado" : "pendiente";
    const { rows } = await pool.query(
      `INSERT INTO pagos
        (proyecto_id, concepto, monto, moneda, estado, metodo, link_pago, vence, pagado_en, orden)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,
         COALESCE((SELECT MAX(orden)+1 FROM pagos WHERE proyecto_id=$1), 0))
       RETURNING id`,
      [
        proyectoId,
        data.concepto.slice(0, 160),
        Math.max(0, Math.round(data.monto || 0)),
        (data.moneda || "COP").slice(0, 3).toUpperCase(),
        estado,
        (data.metodo || "").slice(0, 30),
        (data.linkPago || "").slice(0, 500),
        (data.vence || "").slice(0, 10),
        estado === "pagado" ? new Date().toISOString() : null,
      ]
    );
    return String(rows[0].id);
  } catch (err) {
    console.error("[Proyectos] Error al crear pago:", err);
    return null;
  }
}

export async function actualizarPago(
  id: number,
  data: PagoInput
): Promise<boolean | null> {
  try {
    const pool = await getPool();
    if (!pool) return null;
    await ensureSchema(pool);
    const estado: EstadoPago = data.estado === "pagado" ? "pagado" : "pendiente";
    const { rowCount } = await pool.query(
      `UPDATE pagos SET
        concepto=$2, monto=$3, moneda=$4, estado=$5, metodo=$6,
        link_pago=$7, vence=$8,
        pagado_en = CASE WHEN $5 = 'pagado' THEN COALESCE(pagado_en, now()) ELSE NULL END
       WHERE id=$1`,
      [
        id,
        data.concepto.slice(0, 160),
        Math.max(0, Math.round(data.monto || 0)),
        (data.moneda || "COP").slice(0, 3).toUpperCase(),
        estado,
        (data.metodo || "").slice(0, 30),
        (data.linkPago || "").slice(0, 500),
        (data.vence || "").slice(0, 10),
      ]
    );
    return (rowCount ?? 0) > 0;
  } catch (err) {
    console.error("[Proyectos] Error al actualizar pago:", err);
    return false;
  }
}

export async function eliminarPago(id: number): Promise<boolean | null> {
  try {
    const pool = await getPool();
    if (!pool) return null;
    await ensureSchema(pool);
    const { rowCount } = await pool.query(`DELETE FROM pagos WHERE id=$1`, [id]);
    return (rowCount ?? 0) > 0;
  } catch (err) {
    console.error("[Proyectos] Error al eliminar pago:", err);
    return false;
  }
}

// ── Configuración de cobro ───────────────────────────────────────────────────

const CONFIG_VACIA: ConfigPagos = {
  banco: "",
  tipoCuenta: "",
  numeroCuenta: "",
  titular: "",
  nit: "",
  wompiLink: "",
  nota: "",
  actualizadoEn: "",
};

export async function obtenerConfigPagos(): Promise<ConfigPagos> {
  try {
    const pool = await getPool();
    if (!pool) return CONFIG_VACIA;
    await ensureSchema(pool);
    const { rows } = await pool.query(
      `SELECT banco, tipo_cuenta, numero_cuenta, titular, nit, wompi_link,
              nota, actualizado_en
       FROM config_pagos WHERE id=1 LIMIT 1`
    );
    if (rows.length === 0) return CONFIG_VACIA;
    const r = rows[0];
    return {
      banco: String(r.banco || ""),
      tipoCuenta: String(r.tipo_cuenta || ""),
      numeroCuenta: String(r.numero_cuenta || ""),
      titular: String(r.titular || ""),
      nit: String(r.nit || ""),
      wompiLink: String(r.wompi_link || ""),
      nota: String(r.nota || ""),
      actualizadoEn: r.actualizado_en
        ? new Date(r.actualizado_en as string).toISOString()
        : "",
    };
  } catch (err) {
    console.error("[Proyectos] Error al leer config de pagos:", err);
    return CONFIG_VACIA;
  }
}

export async function guardarConfigPagos(
  data: Omit<ConfigPagos, "actualizadoEn">
): Promise<boolean | null> {
  try {
    const pool = await getPool();
    if (!pool) return null;
    await ensureSchema(pool);
    await pool.query(
      `INSERT INTO config_pagos
        (id, banco, tipo_cuenta, numero_cuenta, titular, nit, wompi_link, nota, actualizado_en)
       VALUES (1,$1,$2,$3,$4,$5,$6,$7, now())
       ON CONFLICT (id) DO UPDATE SET
         banco=EXCLUDED.banco,
         tipo_cuenta=EXCLUDED.tipo_cuenta,
         numero_cuenta=EXCLUDED.numero_cuenta,
         titular=EXCLUDED.titular,
         nit=EXCLUDED.nit,
         wompi_link=EXCLUDED.wompi_link,
         nota=EXCLUDED.nota,
         actualizado_en=now()`,
      [
        (data.banco || "").slice(0, 120),
        (data.tipoCuenta || "").slice(0, 60),
        (data.numeroCuenta || "").slice(0, 60),
        (data.titular || "").slice(0, 160),
        (data.nit || "").slice(0, 40),
        (data.wompiLink || "").slice(0, 500),
        (data.nota || "").slice(0, 800),
      ]
    );
    return true;
  } catch (err) {
    console.error("[Proyectos] Error al guardar config de pagos:", err);
    return false;
  }
}

// ── Usuarios del panel y acceso por proyecto ────────────────────────────────
// El owner (Wilson) entra con PANEL_PASSWORD y no necesita fila en la tabla.
// Los colaboradores tienen cuenta propia (scrypt, sin dependencias nuevas).

function mapUsuario(r: Record<string, unknown>): UsuarioPanel {
  return {
    id: String(r.id),
    email: String(r.email || ""),
    nombre: String(r.nombre || ""),
    rol: r.rol === "owner" ? "owner" : "colaborador",
    activo: r.activo !== false,
    creadoEn: r.creado_en ? new Date(r.creado_en as string).toISOString() : "",
  };
}

function hashearPassword(password: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(16).toString("hex");
    crypto.scrypt(password, salt, 64, (err, derived) => {
      if (err) reject(err);
      else resolve(`scrypt$${salt}$${derived.toString("hex")}`);
    });
  });
}

export function verificarPasswordUsuario(
  stored: string,
  password: string
): boolean {
  const partes = String(stored || "").split("$");
  if (partes.length !== 3 || partes[0] !== "scrypt") return false;
  const esperado = Buffer.from(partes[2], "hex");
  let candidato: Buffer;
  try {
    candidato = crypto.scryptSync(password, partes[1], 64);
  } catch {
    return false;
  }
  return (
    esperado.length === candidato.length &&
    crypto.timingSafeEqual(esperado, candidato)
  );
}

export async function obtenerUsuarioPorEmail(
  email: string
): Promise<(UsuarioPanel & { passwordHash: string }) | null> {
  try {
    const pool = await getPool();
    if (!pool) return null;
    await ensureSchema(pool);
    const { rows } = await pool.query(
      `SELECT id, email, nombre, password_hash, rol, activo, creado_en
       FROM usuarios_panel WHERE lower(email) = lower($1) LIMIT 1`,
      [email.trim()]
    );
    if (!rows.length) return null;
    return {
      ...mapUsuario(rows[0]),
      passwordHash: String(rows[0].password_hash || ""),
    };
  } catch (err) {
    console.error("[Proyectos] Error al buscar usuario:", err);
    return null;
  }
}

export async function obtenerUsuarioPorId(
  id: string
): Promise<UsuarioPanel | null> {
  try {
    const pool = await getPool();
    if (!pool) return null;
    await ensureSchema(pool);
    const { rows } = await pool.query(
      `SELECT id, email, nombre, password_hash, rol, activo, creado_en
       FROM usuarios_panel WHERE id = $1 LIMIT 1`,
      [id]
    );
    return rows.length ? mapUsuario(rows[0]) : null;
  } catch (err) {
    console.error("[Proyectos] Error al buscar usuario por id:", err);
    return null;
  }
}

export async function listarUsuarios(): Promise<UsuarioPanel[] | null> {
  try {
    const pool = await getPool();
    if (!pool) return null;
    await ensureSchema(pool);
    const { rows } = await pool.query(
      `SELECT id, email, nombre, password_hash, rol, activo, creado_en
       FROM usuarios_panel ORDER BY nombre, creado_en`
    );
    return rows.map(mapUsuario);
  } catch (err) {
    console.error("[Proyectos] Error al listar usuarios:", err);
    return null;
  }
}

function hashTokenSetup(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export async function crearUsuarioColaborador(data: {
  nombre: string;
  email: string;
  password?: string;
}): Promise<(UsuarioPanel & { setupToken: string }) | null> {
  try {
    const pool = await getPool();
    if (!pool) return null;
    await ensureSchema(pool);
    // La contraseña la pone el colaborador desde el enlace de invitación;
    // mientras tanto se guarda el hash de una clave aleatoria inutilizable.
    const hash = await hashearPassword(
      data.password && data.password.length >= 10
        ? data.password
        : crypto.randomBytes(32).toString("hex")
    );
    const setupToken = crypto.randomBytes(32).toString("base64url");
    const { rows } = await pool.query(
      `INSERT INTO usuarios_panel (email, nombre, password_hash, rol, activo, setup_token_hash, setup_expira)
       VALUES ($1,$2,$3,'colaborador',true,$4, now() + interval '72 hours')
       RETURNING id, email, nombre, password_hash, rol, activo, creado_en`,
      [
        data.email.trim().toLowerCase().slice(0, 160),
        data.nombre.trim().slice(0, 120),
        hash,
        hashTokenSetup(setupToken),
      ]
    );
    return rows.length
      ? { ...mapUsuario(rows[0]), setupToken }
      : null;
  } catch (err) {
    console.error("[Proyectos] Error al crear usuario:", err);
    return null;
  }
}

/** Genera un enlace de activación nuevo (reenvío de invitación). */
export async function generarInvitacion(
  usuarioId: string
): Promise<string | null> {
  try {
    const pool = await getPool();
    if (!pool) return null;
    await ensureSchema(pool);
    const setupToken = crypto.randomBytes(32).toString("base64url");
    const { rowCount } = await pool.query(
      `UPDATE usuarios_panel
       SET setup_token_hash=$2, setup_expira = now() + interval '72 hours'
       WHERE id=$1 AND activo=true`,
      [usuarioId, hashTokenSetup(setupToken)]
    );
    return (rowCount ?? 0) > 0 ? setupToken : null;
  } catch (err) {
    console.error("[Proyectos] Error al generar invitación:", err);
    return null;
  }
}

/** Activa la cuenta con el token del correo y fija la contraseña elegida. */
export async function activarCuentaConToken(
  token: string,
  password: string
): Promise<boolean | null> {
  try {
    const pool = await getPool();
    if (!pool) return null;
    await ensureSchema(pool);
    const hash = hashTokenSetup(String(token || "").trim());
    if (!hash) return false;
    const { rows } = await pool.query(
      `SELECT id FROM usuarios_panel
       WHERE setup_token_hash=$1 AND setup_token_hash <> ''
         AND setup_expira > now() AND activo=true
       LIMIT 1`,
      [hash]
    );
    if (!rows.length) return false;
    const passwordHash = await hashearPassword(password);
    const { rowCount } = await pool.query(
      `UPDATE usuarios_panel
       SET password_hash=$2, setup_token_hash='', setup_expira=NULL
       WHERE id=$1`,
      [rows[0].id, passwordHash]
    );
    return (rowCount ?? 0) > 0;
  } catch (err) {
    console.error("[Proyectos] Error al activar cuenta:", err);
    return false;
  }
}

export async function fijarActivoUsuario(
  id: string,
  activo: boolean
): Promise<boolean | null> {
  try {
    const pool = await getPool();
    if (!pool) return null;
    await ensureSchema(pool);
    const { rowCount } = await pool.query(
      `UPDATE usuarios_panel SET activo=$2 WHERE id=$1`,
      [id, activo]
    );
    return (rowCount ?? 0) > 0;
  } catch (err) {
    console.error("[Proyectos] Error al actualizar usuario:", err);
    return false;
  }
}

/**
 * ¿Puede esta identidad acceder al proyecto? usuarioId null = owner (tiene
 * acceso a todo si el proyecto existe). Devuelve null si no hay BD/error.
 */
export async function tieneAccesoProyecto(
  proyectoId: number,
  usuarioId: string | null
): Promise<boolean | null> {
  try {
    const pool = await getPool();
    if (!pool) return null;
    await ensureSchema(pool);
    if (!usuarioId) {
      const { rows } = await pool.query(
        `SELECT id FROM proyectos WHERE id=$1 LIMIT 1`,
        [proyectoId]
      );
      return rows.length > 0;
    }
    const { rows } = await pool.query(
      `SELECT 1 FROM miembros_proyecto WHERE proyecto_id=$1 AND usuario_id=$2 LIMIT 1`,
      [proyectoId, usuarioId]
    );
    return rows.length > 0;
  } catch (err) {
    console.error("[Proyectos] Error al verificar acceso:", err);
    return null;
  }
}

/** Proyecto dueño de un hito (para autorizar PATCH/DELETE por hito). */
export async function obtenerProyectoDeHito(
  hitoId: number
): Promise<string | null> {
  try {
    const pool = await getPool();
    if (!pool) return null;
    await ensureSchema(pool);
    const { rows } = await pool.query(
      `SELECT proyecto_id FROM hitos WHERE id=$1 LIMIT 1`,
      [hitoId]
    );
    return rows.length ? String(rows[0].proyecto_id) : null;
  } catch (err) {
    console.error("[Proyectos] Error al buscar proyecto del hito:", err);
    return null;
  }
}

/** Estado actual de un hito: impide que un colaborador revierta el QA del owner. */
export async function obtenerEstadoHito(
  hitoId: number
): Promise<EstadoHito | null> {
  try {
    const pool = await getPool();
    if (!pool) return null;
    await ensureSchema(pool);
    const { rows } = await pool.query(
      `SELECT estado FROM hitos WHERE id=$1 LIMIT 1`,
      [hitoId]
    );
    return rows.length ? (rows[0].estado as EstadoHito) : null;
  } catch (err) {
    console.error("[Proyectos] Error al leer estado del hito:", err);
    return null;
  }
}

/** Nombre y cliente de un proyecto (para avisos del tablero). */
export async function obtenerResumenProyecto(
  proyectoId: number
): Promise<{ nombre: string; cliente: string } | null> {
  try {
    const pool = await getPool();
    if (!pool) return null;
    await ensureSchema(pool);
    const { rows } = await pool.query(
      `SELECT nombre, cliente FROM proyectos WHERE id=$1 LIMIT 1`,
      [proyectoId]
    );
    if (!rows.length) return null;
    return { nombre: String(rows[0].nombre || ""), cliente: String(rows[0].cliente || "") };
  } catch (err) {
    console.error("[Proyectos] Error al leer el resumen del proyecto:", err);
    return null;
  }
}

/**
 * Responsable actual de un hito ("" = Wilson/sin asignar; null = error).
 * Permite que un colaborador edite un hito asignado a otro sin que la
 * validación de asignación lo bloquee, siempre que no lo reasigne.
 */
export async function obtenerAsignadoHito(
  hitoId: number
): Promise<string | null> {
  try {
    const pool = await getPool();
    if (!pool) return null;
    await ensureSchema(pool);
    const { rows } = await pool.query(
      `SELECT asignado_a FROM hitos WHERE id=$1 LIMIT 1`,
      [hitoId]
    );
    if (!rows.length) return null;
    return rows[0].asignado_a ? String(rows[0].asignado_a) : "";
  } catch (err) {
    console.error("[Proyectos] Error al leer responsable del hito:", err);
    return null;
  }
}

/** Checklist actual de un hito (null = error); "" no aplica aquí. */
export async function obtenerChecklist(
  hitoId: number
): Promise<ChecklistItem[] | null> {
  try {
    const pool = await getPool();
    if (!pool) return null;
    await ensureSchema(pool);
    const { rows } = await pool.query(
      `SELECT checklist FROM hitos WHERE id=$1 LIMIT 1`,
      [hitoId]
    );
    if (!rows.length) return null;
    const crudo = rows[0].checklist;
    return sanitizarChecklist(
      Array.isArray(crudo)
        ? crudo
        : (() => {
            try {
              return JSON.parse(String(crudo || "[]"));
            } catch {
              return [];
            }
          })()
    );
  } catch (err) {
    console.error("[Proyectos] Error al leer checklist del hito:", err);
    return null;
  }
}
