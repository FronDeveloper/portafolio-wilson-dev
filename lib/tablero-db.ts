/**
 * Tablero personal estilo Trello por colaborador (server-only).
 *
 * Cada colaborador tiene su propio tablero dentro de un proyecto asignado:
 * columnas, tarjetas, etiquetas, checklist, adjuntos (enlaces) y comentarios.
 * Wilson define los hitos macro en el proyecto; el colaborador organiza su
 * trabajo en este tablero sin alterar los hitos ni el portal del cliente.
 *
 * Igual que proyectos-db: sin DATABASE_URL todo devuelve null y el sitio
 * sigue funcionando (las APIs responden configured:false).
 */

import crypto from "node:crypto";
import type { Pool as PgPool } from "pg";
import { ensureSchema, getPool, sanitizarChecklist } from "./proyectos-db";
import type {
  ChecklistItem,
  Hito,
  RolPanel,
  UsuarioPanel,
} from "./proyectos-db";
import {
  esColumnaHecha,
  inferirTipoAdjunto,
  normalizarTipoAdjunto,
  urlHttpSegura,
} from "./tablero-utils";
import {
  MAX_COLUMNAS_TABLERO,
  MAX_TARJETAS_TABLERO,
  MAX_ETIQUETAS_PROYECTO,
  MAX_ETIQUETAS_POR_TARJETA,
  MAX_ADJUNTOS_TARJETA,
  MAX_COMENTARIOS_TARJETA,
  MAX_ACTIVIDAD_TARJETA,
  MAX_ITEMS_CHECKLIST,
  type TableroColaborador,
  type ColumnaTablero,
  type TarjetaAdjunto,
  TarjetaComentario,
  TarjetaActividad,
  TarjetaTablero,
  EtiquetaProyecto,
  ColumnaInput,
  TarjetaInput,
  TarjetaUpdate,
  EtiquetaInput,
  AdjuntoInput,
  TableroSeguimiento,
  TipoAdjunto,
} from "./tablero-tipos";

export {
  MAX_COLUMNAS_TABLERO,
  MAX_TARJETAS_TABLERO,
  MAX_ETIQUETAS_PROYECTO,
  MAX_ETIQUETAS_POR_TARJETA,
  MAX_ADJUNTOS_TARJETA,
  MAX_COMENTARIOS_TARJETA,
  MAX_ACTIVIDAD_TARJETA,
  MAX_ITEMS_CHECKLIST,
} from "./tablero-tipos";

export type {
  TableroColaborador,
  ColumnaTablero,
  TarjetaAdjunto,
  TarjetaComentario,
  TarjetaActividad,
  TarjetaTablero,
  EtiquetaProyecto,
  ColumnaInput,
  TarjetaInput,
  TarjetaUpdate,
  EtiquetaInput,
  AdjuntoInput,
  TableroSeguimiento,
} from "./tablero-tipos";

// ── Esquema ──────────────────────────────────────────────────────────────────

let _tableroSchemaReady = false;

async function ensureTableroSchema(pool: PgPool): Promise<void> {
  if (_tableroSchemaReady) return;
  await pool.query(`
    -- Tablero personal del colaborador en un proyecto
    CREATE TABLE IF NOT EXISTS tableros_colaborador (
      id BIGSERIAL PRIMARY KEY,
      proyecto_id BIGINT NOT NULL REFERENCES proyectos(id) ON DELETE CASCADE,
      usuario_id BIGINT NOT NULL REFERENCES usuarios_panel(id) ON DELETE CASCADE,
      nombre TEXT NOT NULL DEFAULT 'Mi tablero',
      fondo TEXT,
      creado_en TIMESTAMPTZ NOT NULL DEFAULT now(),
      UNIQUE (proyecto_id, usuario_id)
    );
    ALTER TABLE tableros_colaborador ADD COLUMN IF NOT EXISTS fondo TEXT;

    -- Columnas personalizables por tablero
    CREATE TABLE IF NOT EXISTS columnas_tablero (
      id BIGSERIAL PRIMARY KEY,
      tablero_id BIGINT NOT NULL REFERENCES tableros_colaborador(id) ON DELETE CASCADE,
      titulo TEXT NOT NULL,
      orden INTEGER NOT NULL DEFAULT 0,
      color TEXT,
      wip_limit INTEGER,
      creada_en TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS columnas_tablero_idx ON columnas_tablero(tablero_id, orden);

    -- Tarjetas de trabajo del colaborador
    CREATE TABLE IF NOT EXISTS tarjetas_tablero (
      id BIGSERIAL PRIMARY KEY,
      columna_id BIGINT NOT NULL REFERENCES columnas_tablero(id) ON DELETE CASCADE,
      proyecto_id BIGINT NOT NULL REFERENCES proyectos(id) ON DELETE CASCADE,
      hito_macro_id BIGINT REFERENCES hitos(id) ON DELETE SET NULL,
      titulo TEXT NOT NULL,
      descripcion TEXT NOT NULL DEFAULT '',
      portada TEXT,
      orden INTEGER NOT NULL DEFAULT 0,
      fecha_inicio DATE,
      fecha_vence DATE,
      fecha_completada TIMESTAMPTZ,
      asignado_a BIGINT REFERENCES usuarios_panel(id) ON DELETE SET NULL,
      etiquetas JSONB NOT NULL DEFAULT '[]'::jsonb,
      checklist JSONB NOT NULL DEFAULT '[]'::jsonb,
      adjuntos JSONB NOT NULL DEFAULT '[]'::jsonb,
      comentarios JSONB NOT NULL DEFAULT '[]'::jsonb,
      actividad JSONB NOT NULL DEFAULT '[]'::jsonb,
      creado_en TIMESTAMPTZ NOT NULL DEFAULT now(),
      actualizado_en TIMESTAMPTZ NOT NULL DEFAULT now(),
      archivada BOOLEAN NOT NULL DEFAULT false
    );
    CREATE INDEX IF NOT EXISTS tarjetas_columna_idx ON tarjetas_tablero(columna_id, orden);
    CREATE INDEX IF NOT EXISTS tarjetas_proyecto_idx ON tarjetas_tablero(proyecto_id);
    CREATE INDEX IF NOT EXISTS tarjetas_hito_macro_idx ON tarjetas_tablero(hito_macro_id);

    ALTER TABLE tarjetas_tablero ADD COLUMN IF NOT EXISTS actividad JSONB NOT NULL DEFAULT '[]'::jsonb;
    ALTER TABLE tarjetas_tablero ADD COLUMN IF NOT EXISTS portada TEXT;

    -- Etiquetas por proyecto (usuario_id NULL = global del proyecto, solo Wilson)
    CREATE TABLE IF NOT EXISTS etiquetas_proyecto (
      id BIGSERIAL PRIMARY KEY,
      proyecto_id BIGINT NOT NULL REFERENCES proyectos(id) ON DELETE CASCADE,
      usuario_id BIGINT REFERENCES usuarios_panel(id) ON DELETE SET NULL,
      nombre TEXT NOT NULL,
      color TEXT NOT NULL,
      creada_en TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS etiquetas_proyecto_idx ON etiquetas_proyecto(proyecto_id, usuario_id);
  `);
  _tableroSchemaReady = true;
}

async function getDb(): Promise<PgPool | null> {
  const pool = await getPool();
  if (!pool) return null;
  await ensureSchema(pool);
  await ensureTableroSchema(pool);
  return pool;
}

// ── Mappers / sanitizadores ──────────────────────────────────────────────────

function isoDesde(v: unknown): string {
  if (!v) return "";
  const d = new Date(v as string | Date);
  return Number.isNaN(d.getTime()) ? "" : d.toISOString();
}

/** DATE de pg llega como Date local o string; siempre devolvemos YYYY-MM-DD. */
function fechaDia(v: unknown): string {
  if (!v) return "";
  if (v instanceof Date) {
    if (Number.isNaN(v.getTime())) return "";
    return `${v.getFullYear()}-${String(v.getMonth() + 1).padStart(2, "0")}-${String(
      v.getDate()
    ).padStart(2, "0")}`;
  }
  const s = String(v);
  return /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : "";
}

function parseJsonArray<T>(v: unknown): T[] {
  if (Array.isArray(v)) return v as T[];
  if (typeof v === "string") {
    try {
      const parsed = JSON.parse(v);
      return Array.isArray(parsed) ? (parsed as T[]) : [];
    } catch {
      return [];
    }
  }
  return [];
}

function mapTablero(r: Record<string, unknown>): TableroColaborador {
  return {
    id: String(r.id),
    proyectoId: String(r.proyecto_id),
    usuarioId: String(r.usuario_id),
    nombre: String(r.nombre || "Mi tablero"),
    fondo: r.fondo ? String(r.fondo) : undefined,
    creadoEn: isoDesde(r.creado_en),
  };
}

function mapColumna(r: Record<string, unknown>): ColumnaTablero {
  const wip = Number(r.wip_limit);
  return {
    id: String(r.id),
    tableroId: String(r.tablero_id),
    titulo: String(r.titulo || ""),
    orden: Number(r.orden) || 0,
    color: r.color ? String(r.color) : undefined,
    wipLimit: Number.isFinite(wip) && wip > 0 ? Math.min(50, Math.round(wip)) : undefined,
    creadaEn: isoDesde(r.creada_en),
  };
}

function sanitizarAdjuntos(raw: unknown): TarjetaAdjunto[] {
  return parseJsonArray<Record<string, unknown>>(raw)
    .slice(0, MAX_ADJUNTOS_TARJETA)
    .map((a): TarjetaAdjunto | null => {
      const url = urlHttpSegura(a.url);
      if (!url) return null;
      const tipo = normalizarTipoAdjunto(a.tipo) || inferirTipoAdjunto(url);
      const thumb = a.thumbnailUrl ? urlHttpSegura(a.thumbnailUrl) : null;
      return {
        id: typeof a.id === "string" && a.id ? a.id : crypto.randomBytes(6).toString("hex"),
        tipo,
        nombre: String(a.nombre || "Enlace").slice(0, 160),
        url,
        thumbnailUrl: thumb || undefined,
        subidoPor: String(a.subidoPor || ""),
        subidoEn: isoDesde(a.subidoEn),
      };
    })
    .filter((a): a is TarjetaAdjunto => a !== null);
}

function sanitizarComentarios(raw: unknown): TarjetaComentario[] {
  return parseJsonArray<Record<string, unknown>>(raw)
    .slice(-MAX_COMENTARIOS_TARJETA)
    .map((c) => ({
      id: typeof c.id === "string" && c.id ? c.id : crypto.randomBytes(6).toString("hex"),
      autorId: String(c.autorId || ""),
      autorNombre: String(c.autorNombre || "Usuario").slice(0, 80),
      texto: String(c.texto || "").slice(0, 2000),
      creadoEn: isoDesde(c.creadoEn),
      editadoEn: c.editadoEn ? isoDesde(c.editadoEn) : undefined,
      reacciones: parseJsonArray<unknown>(c.reacciones)
        .filter((x): x is string => typeof x === "string")
        .slice(0, 50),
    }))
    .filter((c) => c.id && c.texto);
}

function sanitizarActividad(raw: unknown): TarjetaActividad[] {
  return parseJsonArray<Record<string, unknown>>(raw)
    .slice(-MAX_ACTIVIDAD_TARJETA)
    .map((a) => ({
      id: typeof a.id === "string" && a.id ? a.id : crypto.randomBytes(5).toString("hex"),
      usuarioNombre: String(a.usuarioNombre || "").slice(0, 80),
      texto: String(a.texto || "").slice(0, 200),
      creadoEn: isoDesde(a.creadoEn),
    }))
    .filter((a) => a.texto);
}

function mapTarjeta(r: Record<string, unknown>): TarjetaTablero {
  return {
    id: String(r.id),
    columnaId: String(r.columna_id),
    proyectoId: String(r.proyecto_id),
    hitoMacroId: r.hito_macro_id ? String(r.hito_macro_id) : undefined,
    titulo: String(r.titulo || ""),
    descripcion: String(r.descripcion || ""),
    portada: r.portada ? String(r.portada) : undefined,
    orden: Number(r.orden) || 0,
    fechaInicio: fechaDia(r.fecha_inicio) || undefined,
    fechaVence: fechaDia(r.fecha_vence) || undefined,
    fechaCompletada: r.fecha_completada ? isoDesde(r.fecha_completada) : undefined,
    asignadoA: r.asignado_a ? String(r.asignado_a) : undefined,
    etiquetas: parseJsonArray<unknown>(r.etiquetas)
      .filter((x): x is string => typeof x === "string")
      .slice(0, 30),
    checklist: sanitizarChecklist(r.checklist),
    adjuntos: sanitizarAdjuntos(r.adjuntos),
    comentarios: sanitizarComentarios(r.comentarios),
    actividad: sanitizarActividad(r.actividad),
    creadoEn: isoDesde(r.creado_en),
    actualizadoEn: isoDesde(r.actualizado_en),
    archivada: Boolean(r.archivada),
  };
}

function mapEtiqueta(r: Record<string, unknown>): EtiquetaProyecto {
  return {
    id: String(r.id),
    proyectoId: String(r.proyecto_id),
    usuarioId: r.usuario_id ? String(r.usuario_id) : undefined,
    nombre: String(r.nombre || ""),
    color: String(r.color || "#6366f1"),
    creadaEn: isoDesde(r.creada_en),
  };
}

function mapHitoMacro(r: Record<string, unknown>): Hito {
  const estado = String(r.estado);
  return {
    id: String(r.id),
    proyectoId: String(r.proyecto_id),
    titulo: String(r.titulo || ""),
    descripcion: String(r.descripcion || ""),
    estado:
      estado === "en_curso" || estado === "en_revision" || estado === "completado"
        ? estado
        : "pendiente",
    fecha: String(r.fecha || ""),
    aprobadoPor: String(r.aprobado_por || ""),
    aprobadoEn: r.aprobado_en ? isoDesde(r.aprobado_en) : "",
    asignadoA: r.asignado_a ? String(r.asignado_a) : "",
    asignadoNombre: r.asignado_nombre ? String(r.asignado_nombre) : undefined,
    checklist: sanitizarChecklist(r.checklist),
    orden: Number(r.orden) || 0,
  };
}

const COLUMNAS_SELECT = `id, tablero_id, titulo, orden, color, wip_limit, creada_en`;
const TARJETAS_SELECT = `id, columna_id, proyecto_id, hito_macro_id, titulo, descripcion, portada, orden,
  fecha_inicio, fecha_vence, fecha_completada, asignado_a,
  etiquetas, checklist, adjuntos, comentarios, actividad,
  creado_en, actualizado_en, archivada`;

const TITULOS_DEFECTO: Array<{ titulo: string; color: string }> = [
  { titulo: "Por hacer", color: "#64748b" },
  { titulo: "En curso", color: "#3b82f6" },
  { titulo: "En revisión", color: "#f59e0b" },
  { titulo: "Hecho", color: "#22c55e" },
];

// ── Tablero ──────────────────────────────────────────────────────────────────

export async function obtenerOTableroColaborador(
  proyectoId: number,
  usuarioId: string
): Promise<TableroColaborador | null> {
  try {
    const pool = await getDb();
    if (!pool) return null;
    const { rows } = await pool.query(
      `SELECT id, proyecto_id, usuario_id, nombre, fondo, creado_en
       FROM tableros_colaborador WHERE proyecto_id=$1 AND usuario_id=$2 LIMIT 1`,
      [proyectoId, usuarioId]
    );
    return rows.length ? mapTablero(rows[0]) : null;
  } catch (err) {
    console.error("[Tablero] Error al obtener tablero:", err);
    return null;
  }
}

/**
 * Obtiene el tablero del colaborador en el proyecto o lo crea con sus 4
 * columnas por defecto. Idempotente: si ya existe no duplica columnas.
 */
export async function obtenerOCrearTableroColaborador(
  proyectoId: number,
  usuarioId: string,
  nombre?: string
): Promise<TableroColaborador | null> {
  try {
    const pool = await getDb();
    if (!pool) return null;
    let tablero = await obtenerOTableroColaborador(proyectoId, usuarioId);
    if (!tablero) {
      try {
        const { rows } = await pool.query(
          `INSERT INTO tableros_colaborador (proyecto_id, usuario_id, nombre)
           VALUES ($1,$2,$3)
           RETURNING id, proyecto_id, usuario_id, nombre, fondo, creado_en`,
          [proyectoId, usuarioId, (nombre || "Mi tablero").slice(0, 80)]
        );
        tablero = mapTablero(rows[0]);
      } catch (err) {
        // Otro request pudo crearlo al mismo tiempo (UNIQUE proyecto, usuario).
        console.warn("[Tablero] Reintentando lectura tras crear tablero:", err);
        tablero = await obtenerOTableroColaborador(proyectoId, usuarioId);
        if (!tablero) return null;
      }
    }
    const { rows: cols } = await pool.query(
      `SELECT id FROM columnas_tablero WHERE tablero_id=$1 LIMIT 1`,
      [tablero.id]
    );
    if (!cols.length) {
      for (let i = 0; i < TITULOS_DEFECTO.length; i++) {
        const col = TITULOS_DEFECTO[i];
        await pool.query(
          `INSERT INTO columnas_tablero (tablero_id, titulo, orden, color)
           VALUES ($1,$2,$3,$4)`,
          [tablero.id, col.titulo, i, col.color]
        );
      }
    }
    return tablero;
  } catch (err) {
    console.error("[Tablero] Error al crear tablero:", err);
    return null;
  }
}

/** Actualiza el nombre y/o el fondo del tablero del colaborador. */
export async function actualizarTableroColaborador(
  id: string,
  data: { nombre?: string; fondo?: string | null }
): Promise<TableroColaborador | null> {
  try {
    const pool = await getDb();
    if (!pool) return null;
    const sets: string[] = [];
    const vals: unknown[] = [];
    let idx = 1;
    if (data.nombre !== undefined) {
      sets.push(`nombre=$${idx++}`);
      vals.push(data.nombre.slice(0, 80));
    }
    if (data.fondo !== undefined) {
      sets.push(`fondo=$${idx++}`);
      vals.push(data.fondo || null);
    }
    if (!sets.length) {
      const { rows } = await pool.query(
        `SELECT id, proyecto_id, usuario_id, nombre, fondo, creado_en
         FROM tableros_colaborador WHERE id=$1 LIMIT 1`,
        [id]
      );
      return rows.length ? mapTablero(rows[0]) : null;
    }
    vals.push(id);
    const { rows } = await pool.query(
      `UPDATE tableros_colaborador SET ${sets.join(", ")}
       WHERE id=$${idx}
       RETURNING id, proyecto_id, usuario_id, nombre, fondo, creado_en`,
      vals
    );
    return rows.length ? mapTablero(rows[0]) : null;
  } catch (err) {
    console.error("[Tablero] Error al actualizar tablero:", err);
    return null;
  }
}

// ── Columnas ─────────────────────────────────────────────────────────────────

export async function listarColumnasTablero(
  tableroId: string
): Promise<ColumnaTablero[] | null> {
  try {
    const pool = await getDb();
    if (!pool) return null;
    const { rows } = await pool.query(
      `SELECT ${COLUMNAS_SELECT} FROM columnas_tablero
       WHERE tablero_id=$1 ORDER BY orden, id`,
      [tableroId]
    );
    return rows.map(mapColumna);
  } catch (err) {
    console.error("[Tablero] Error al listar columnas:", err);
    return null;
  }
}

export async function obtenerColumnaTablero(
  id: string
): Promise<ColumnaTablero | null> {
  try {
    const pool = await getDb();
    if (!pool) return null;
    const { rows } = await pool.query(
      `SELECT ${COLUMNAS_SELECT} FROM columnas_tablero WHERE id=$1 LIMIT 1`,
      [id]
    );
    return rows.length ? mapColumna(rows[0]) : null;
  } catch (err) {
    console.error("[Tablero] Error al obtener columna:", err);
    return null;
  }
}

export async function crearColumnaTablero(
  tableroId: string,
  data: ColumnaInput
): Promise<string | null> {
  try {
    const pool = await getDb();
    if (!pool) return null;
    const { rows: ord } = await pool.query(
      `SELECT COALESCE(MAX(orden), -1) + 1 AS siguiente
       FROM columnas_tablero WHERE tablero_id=$1`,
      [tableroId]
    );
    const orden = Number(ord[0]?.siguiente ?? 0) || 0;
    const { rows } = await pool.query(
      `INSERT INTO columnas_tablero (tablero_id, titulo, orden, color, wip_limit)
       VALUES ($1,$2,$3,$4,$5) RETURNING id`,
      [
        tableroId,
        data.titulo.slice(0, 80),
        orden,
        data.color ? data.color.slice(0, 7) : null,
        data.wipLimit && data.wipLimit > 0 ? Math.min(50, Math.round(data.wipLimit)) : null,
      ]
    );
    return String(rows[0].id);
  } catch (err) {
    console.error("[Tablero] Error al crear columna:", err);
    return null;
  }
}

export async function actualizarColumnaTablero(
  id: string,
  data: Partial<ColumnaInput>
): Promise<boolean | null> {
  try {
    const pool = await getDb();
    if (!pool) return null;
    const sets: string[] = [];
    const vals: unknown[] = [];
    let idx = 1;
    if (data.titulo !== undefined) {
      sets.push(`titulo=$${idx++}`);
      vals.push(data.titulo.slice(0, 80));
    }
    if (data.color !== undefined) {
      sets.push(`color=$${idx++}`);
      vals.push(data.color ? data.color.slice(0, 7) : null);
    }
    if (data.wipLimit !== undefined) {
      sets.push(`wip_limit=$${idx++}`);
      vals.push(data.wipLimit > 0 ? Math.min(50, Math.round(data.wipLimit)) : null);
    }
    if (!sets.length) return true;
    vals.push(id);
    const { rowCount } = await pool.query(
      `UPDATE columnas_tablero SET ${sets.join(", ")} WHERE id=$${idx}`,
      vals
    );
    return (rowCount ?? 0) > 0;
  } catch (err) {
    console.error("[Tablero] Error al actualizar columna:", err);
    return false;
  }
}

export async function reordenarColumnasTablero(
  tableroId: string,
  ordenIds: string[]
): Promise<boolean | null> {
  try {
    const pool = await getDb();
    if (!pool) return null;
    for (let i = 0; i < ordenIds.length; i++) {
      await pool.query(
        `UPDATE columnas_tablero SET orden=$1 WHERE id=$2 AND tablero_id=$3`,
        [i, ordenIds[i], tableroId]
      );
    }
    return true;
  } catch (err) {
    console.error("[Tablero] Error al reordenar columnas:", err);
    return false;
  }
}

export async function eliminarColumnaTablero(
  id: string
): Promise<boolean | null> {
  try {
    const pool = await getDb();
    if (!pool) return null;
    const { rowCount } = await pool.query(
      `DELETE FROM columnas_tablero WHERE id=$1`,
      [id]
    );
    return (rowCount ?? 0) > 0;
  } catch (err) {
    console.error("[Tablero] Error al eliminar columna:", err);
    return false;
  }
}

// ── Tarjetas ─────────────────────────────────────────────────────────────────

export async function listarTarjetasTablero(
  proyectoId: number,
  filtros?: { columnaId?: string; archivada?: boolean; hitoMacroId?: string }
): Promise<TarjetaTablero[] | null> {
  try {
    const pool = await getDb();
    if (!pool) return null;
    const where: string[] = ["proyecto_id=$1"];
    const vals: unknown[] = [proyectoId];
    if (filtros?.columnaId) {
      vals.push(filtros.columnaId);
      where.push(`columna_id=$${vals.length}`);
    }
    if (filtros?.archivada !== undefined) {
      vals.push(filtros.archivada);
      where.push(`archivada=$${vals.length}`);
    }
    if (filtros?.hitoMacroId) {
      vals.push(filtros.hitoMacroId);
      where.push(`hito_macro_id=$${vals.length}`);
    }
    const { rows } = await pool.query(
      `SELECT ${TARJETAS_SELECT} FROM tarjetas_tablero
       WHERE ${where.join(" AND ")}
       ORDER BY columna_id, orden, id`,
      vals
    );
    return rows.map(mapTarjeta);
  } catch (err) {
    console.error("[Tablero] Error al listar tarjetas:", err);
    return null;
  }
}

/** Tarjetas que pertenecen a las columnas de un tablero concreto. */
export async function listarTarjetasDeTablero(
  tableroId: string,
  proyectoId: number,
  filtros?: { archivada?: boolean; hitoMacroId?: string }
): Promise<TarjetaTablero[] | null> {
  try {
    const columnas = await listarColumnasTablero(tableroId);
    if (!columnas) return null;
    const tarjetas = await listarTarjetasTablero(proyectoId, filtros);
    if (!tarjetas) return null;
    const ids = new Set(columnas.map((c) => c.id));
    return tarjetas.filter((t) => ids.has(t.columnaId));
  } catch (err) {
    console.error("[Tablero] Error al listar tarjetas del tablero:", err);
    return null;
  }
}

export async function obtenerTarjetaTablero(
  id: string
): Promise<TarjetaTablero | null> {
  try {
    const pool = await getDb();
    if (!pool) return null;
    const { rows } = await pool.query(
      `SELECT ${TARJETAS_SELECT} FROM tarjetas_tablero WHERE id=$1 LIMIT 1`,
      [id]
    );
    return rows.length ? mapTarjeta(rows[0]) : null;
  } catch (err) {
    console.error("[Tablero] Error al obtener tarjeta:", err);
    return null;
  }
}

export async function contarTarjetasActivasEnColumna(
  columnaId: string,
  excluirTarjetaId?: string
): Promise<number | null> {
  try {
    const pool = await getDb();
    if (!pool) return null;
    const { rows } = excluirTarjetaId
      ? await pool.query(
          `SELECT COUNT(*)::int AS total FROM tarjetas_tablero
           WHERE columna_id=$1 AND archivada=false AND id<>$2`,
          [columnaId, excluirTarjetaId]
        )
      : await pool.query(
          `SELECT COUNT(*)::int AS total FROM tarjetas_tablero
           WHERE columna_id=$1 AND archivada=false`,
          [columnaId]
        );
    return Number(rows[0]?.total ?? 0) || 0;
  } catch (err) {
    console.error("[Tablero] Error al contar tarjetas de columna:", err);
    return null;
  }
}

export async function contarTarjetasActivasDeTablero(
  tableroId: string,
  proyectoId: number
): Promise<number | null> {
  try {
    const pool = await getDb();
    if (!pool) return null;
    const { rows } = await pool.query(
      `SELECT COUNT(*)::int AS total
       FROM tarjetas_tablero t
       JOIN columnas_tablero c ON c.id = t.columna_id
       WHERE c.tablero_id=$1 AND t.proyecto_id=$2 AND t.archivada=false`,
      [tableroId, proyectoId]
    );
    return Number(rows[0]?.total ?? 0) || 0;
  } catch (err) {
    console.error("[Tablero] Error al contar tarjetas del tablero:", err);
    return null;
  }
}

export async function crearTarjetaTablero(
  proyectoId: number,
  data: TarjetaInput,
  usuarioId: string,
  fechaCompletada?: string
): Promise<string | null> {
  try {
    const pool = await getDb();
    if (!pool) return null;
    const { rows: ord } = await pool.query(
      `SELECT COALESCE(MAX(orden), -1) + 1 AS siguiente
       FROM tarjetas_tablero WHERE columna_id=$1`,
      [data.columnaId]
    );
    const orden = Number(ord[0]?.siguiente ?? 0) || 0;
    const hitoNum = data.hitoMacroId ? Number(data.hitoMacroId) : NaN;
    const { rows } = await pool.query(
      `INSERT INTO tarjetas_tablero
        (columna_id, proyecto_id, hito_macro_id, titulo, descripcion, portada,
         orden, fecha_inicio, fecha_vence, fecha_completada, asignado_a,
         etiquetas, checklist)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12::jsonb,$13::jsonb)
       RETURNING id`,
      [
        data.columnaId,
        proyectoId,
        Number.isInteger(hitoNum) && hitoNum > 0 ? hitoNum : null,
        data.titulo.slice(0, 200),
        (data.descripcion || "").slice(0, 10000),
        data.portada || null,
        orden,
        data.fechaInicio?.slice(0, 10) || null,
        data.fechaVence?.slice(0, 10) || null,
        fechaCompletada || null,
        data.asignadoA || usuarioId,
        JSON.stringify(data.etiquetas || []),
        JSON.stringify(sanitizarChecklist(data.checklist)),
      ]
    );
    return String(rows[0].id);
  } catch (err) {
    console.error("[Tablero] Error al crear tarjeta:", err);
    return null;
  }
}

export async function actualizarTarjetaTablero(
  id: string,
  data: TarjetaUpdate
): Promise<boolean | null> {
  try {
    const pool = await getDb();
    if (!pool) return null;
    const sets: string[] = ["actualizado_en=now()"];
    const vals: unknown[] = [];
    let idx = 1;
    if (data.titulo !== undefined) {
      sets.push(`titulo=$${idx++}`);
      vals.push(data.titulo.slice(0, 200));
    }
    if (data.descripcion !== undefined) {
      sets.push(`descripcion=$${idx++}`);
      vals.push((data.descripcion || "").slice(0, 10000));
    }
    if (data.portada !== undefined) {
      sets.push(`portada=$${idx++}`);
      vals.push(data.portada || null);
    }
    if (data.orden !== undefined) {
      sets.push(`orden=$${idx++}`);
      vals.push(data.orden);
    }
    if (data.fechaInicio !== undefined) {
      sets.push(`fecha_inicio=$${idx++}`);
      vals.push(data.fechaInicio?.slice(0, 10) || null);
    }
    if (data.fechaVence !== undefined) {
      sets.push(`fecha_vence=$${idx++}`);
      vals.push(data.fechaVence?.slice(0, 10) || null);
    }
    if (data.fechaCompletada !== undefined) {
      sets.push(`fecha_completada=$${idx++}`);
      vals.push(data.fechaCompletada);
    }
    if (data.hitoMacroId !== undefined) {
      const n = Number(data.hitoMacroId);
      sets.push(`hito_macro_id=$${idx++}`);
      vals.push(data.hitoMacroId && Number.isInteger(n) && n > 0 ? n : null);
    }
    if (data.asignadoA !== undefined) {
      const n = Number(data.asignadoA);
      sets.push(`asignado_a=$${idx++}`);
      vals.push(data.asignadoA && Number.isInteger(n) ? n : null);
    }
    if (data.etiquetas !== undefined) {
      sets.push(`etiquetas=$${idx++}::jsonb`);
      vals.push(JSON.stringify(data.etiquetas));
    }
    if (data.checklist !== undefined) {
      sets.push(`checklist=$${idx++}::jsonb`);
      vals.push(JSON.stringify(sanitizarChecklist(data.checklist)));
    }
    if (data.archivada !== undefined) {
      sets.push(`archivada=$${idx++}`);
      vals.push(data.archivada);
    }
    if (sets.length === 1) return true;
    vals.push(id);
    const { rowCount } = await pool.query(
      `UPDATE tarjetas_tablero SET ${sets.join(", ")} WHERE id=$${idx}`,
      vals
    );
    return (rowCount ?? 0) > 0;
  } catch (err) {
    console.error("[Tablero] Error al actualizar tarjeta:", err);
    return false;
  }
}

/**
 * Mueve una tarjeta a `columnaId` en la posición `indice` (0 = arriba) entre
 * las tarjetas activas de la columna destino y reindexa origen y destino.
 * `fechaCompletada`: undefined = no tocar; null = limpiar; string = fijar.
 */
export async function moverTarjetaTablero(
  id: string,
  columnaId: string,
  indice: number,
  fechaCompletada?: string | null
): Promise<boolean | null> {
  try {
    const pool = await getDb();
    if (!pool) return null;
    const tarjeta = await obtenerTarjetaTablero(id);
    if (!tarjeta) return false;

    const destino = (
      await listarTarjetasTablero(Number(tarjeta.proyectoId), {
        columnaId,
        archivada: false,
      })
    )?.filter((t) => t.id !== id)
      .sort((a, b) => a.orden - b.orden || Number(a.id) - Number(b.id)) || [];
    const pos = Math.max(
      0,
      Math.min(Math.floor(Number(indice) || 0), destino.length)
    );
    destino.splice(pos, 0, tarjeta);

    if (fechaCompletada !== undefined) {
      await pool.query(
        `UPDATE tarjetas_tablero
         SET columna_id=$1, orden=$2, fecha_completada=$3, actualizado_en=now()
         WHERE id=$4`,
        [columnaId, pos, fechaCompletada, id]
      );
    } else {
      await pool.query(
        `UPDATE tarjetas_tablero
         SET columna_id=$1, orden=$2, actualizado_en=now()
         WHERE id=$3`,
        [columnaId, pos, id]
      );
    }

    for (let i = 0; i < destino.length; i++) {
      if (destino[i].id === id) continue;
      await pool.query(
        `UPDATE tarjetas_tablero SET orden=$1 WHERE id=$2`,
        [i, destino[i].id]
      );
    }

    if (tarjeta.columnaId !== columnaId) {
      const origen = (
        await listarTarjetasTablero(Number(tarjeta.proyectoId), {
          columnaId: tarjeta.columnaId,
          archivada: false,
        })
      )
        ?.filter((t) => t.id !== id)
        .sort((a, b) => a.orden - b.orden || Number(a.id) - Number(b.id)) || [];
      for (let i = 0; i < origen.length; i++) {
        await pool.query(
          `UPDATE tarjetas_tablero SET orden=$1 WHERE id=$2`,
          [i, origen[i].id]
        );
      }
    }
    return true;
  } catch (err) {
    console.error("[Tablero] Error al mover tarjeta:", err);
    return false;
  }
}

export async function reordenarTarjetasColumna(
  columnaId: string,
  tarjetaIds: string[]
): Promise<boolean | null> {
  try {
    const pool = await getDb();
    if (!pool) return null;
    for (let i = 0; i < tarjetaIds.length; i++) {
      await pool.query(
        `UPDATE tarjetas_tablero SET orden=$1
         WHERE id=$2 AND columna_id=$3`,
        [i, tarjetaIds[i], columnaId]
      );
    }
    return true;
  } catch (err) {
    console.error("[Tablero] Error al reordenar tarjetas:", err);
    return false;
  }
}

export async function eliminarTarjetaTablero(
  id: string
): Promise<boolean | null> {
  try {
    const pool = await getDb();
    if (!pool) return null;
    const { rowCount } = await pool.query(
      `DELETE FROM tarjetas_tablero WHERE id=$1`,
      [id]
    );
    return (rowCount ?? 0) > 0;
  } catch (err) {
    console.error("[Tablero] Error al eliminar tarjeta:", err);
    return false;
  }
}

/** Archiva o restaura una tarjeta; al restaurar la manda al final de su columna. */
export async function archivarTarjetaTablero(
  id: string,
  archivar: boolean
): Promise<boolean | null> {
  try {
    if (archivar) return actualizarTarjetaTablero(id, { archivada: true });
    const pool = await getDb();
    if (!pool) return null;
    const tarjeta = await obtenerTarjetaTablero(id);
    if (!tarjeta) return false;
    const { rows } = await pool.query(
      `SELECT COALESCE(MAX(orden), -1) + 1 AS siguiente
       FROM tarjetas_tablero WHERE columna_id=$1`,
      [tarjeta.columnaId]
    );
    const orden = Number(rows[0]?.siguiente ?? 0) || 0;
    return actualizarTarjetaTablero(id, { archivada: false, orden });
  } catch (err) {
    console.error("[Tablero] Error al archivar tarjeta:", err);
    return false;
  }
}

// ── Etiquetas ────────────────────────────────────────────────────────────────

/** Sin usuarioId devuelve todas (útil para Wilson); con usuarioId: globales + propias. */
export async function listarEtiquetasProyecto(
  proyectoId: number,
  usuarioId?: string
): Promise<EtiquetaProyecto[] | null> {
  try {
    const pool = await getDb();
    if (!pool) return null;
    let query = `SELECT id, proyecto_id, usuario_id, nombre, color, creada_en
      FROM etiquetas_proyecto WHERE proyecto_id=$1`;
    const vals: unknown[] = [proyectoId];
    if (usuarioId) {
      query += ` AND (usuario_id IS NULL OR usuario_id=$2)`;
      vals.push(usuarioId);
    }
    query += ` ORDER BY usuario_id NULLS FIRST, nombre, id`;
    const { rows } = await pool.query(query, vals);
    return rows.map(mapEtiqueta);
  } catch (err) {
    console.error("[Tablero] Error al listar etiquetas:", err);
    return null;
  }
}

export async function obtenerEtiquetaProyecto(
  id: string
): Promise<EtiquetaProyecto | null> {
  try {
    const pool = await getDb();
    if (!pool) return null;
    const { rows } = await pool.query(
      `SELECT id, proyecto_id, usuario_id, nombre, color, creada_en
       FROM etiquetas_proyecto WHERE id=$1 LIMIT 1`,
      [id]
    );
    return rows.length ? mapEtiqueta(rows[0]) : null;
  } catch (err) {
    console.error("[Tablero] Error al obtener etiqueta:", err);
    return null;
  }
}

export async function contarEtiquetasProyecto(
  proyectoId: number,
  usuarioId?: string
): Promise<number | null> {
  try {
    const pool = await getDb();
    if (!pool) return null;
    const { rows } = usuarioId
      ? await pool.query(
          `SELECT COUNT(*)::int AS total FROM etiquetas_proyecto
           WHERE proyecto_id=$1 AND (usuario_id IS NULL OR usuario_id=$2)`,
          [proyectoId, usuarioId]
        )
      : await pool.query(
          `SELECT COUNT(*)::int AS total FROM etiquetas_proyecto WHERE proyecto_id=$1`,
          [proyectoId]
        );
    return Number(rows[0]?.total ?? 0) || 0;
  } catch (err) {
    console.error("[Tablero] Error al contar etiquetas:", err);
    return null;
  }
}

export async function crearEtiquetaProyecto(
  proyectoId: number,
  data: EtiquetaInput
): Promise<string | null> {
  try {
    const pool = await getDb();
    if (!pool) return null;
    const { rows } = await pool.query(
      `INSERT INTO etiquetas_proyecto (proyecto_id, usuario_id, nombre, color)
       VALUES ($1,$2,$3,$4) RETURNING id`,
      [
        proyectoId,
        data.usuarioId ? Number(data.usuarioId) : null,
        data.nombre.slice(0, 40),
        data.color.slice(0, 7),
      ]
    );
    return String(rows[0].id);
  } catch (err) {
    console.error("[Tablero] Error al crear etiqueta:", err);
    return null;
  }
}

export async function actualizarEtiquetaProyecto(
  id: string,
  data: { nombre?: string; color?: string }
): Promise<boolean | null> {
  try {
    const pool = await getDb();
    if (!pool) return null;
    const sets: string[] = [];
    const vals: unknown[] = [];
    let idx = 1;
    if (data.nombre !== undefined) {
      sets.push(`nombre=$${idx++}`);
      vals.push(data.nombre.slice(0, 40));
    }
    if (data.color !== undefined) {
      sets.push(`color=$${idx++}`);
      vals.push(data.color.slice(0, 7));
    }
    if (!sets.length) return true;
    vals.push(id);
    const { rowCount } = await pool.query(
      `UPDATE etiquetas_proyecto SET ${sets.join(", ")} WHERE id=$${idx}`,
      vals
    );
    return (rowCount ?? 0) > 0;
  } catch (err) {
    console.error("[Tablero] Error al actualizar etiqueta:", err);
    return false;
  }
}

export async function eliminarEtiquetaProyecto(
  id: string
): Promise<boolean | null> {
  try {
    const pool = await getDb();
    if (!pool) return null;
    const { rowCount } = await pool.query(
      `DELETE FROM etiquetas_proyecto WHERE id=$1`,
      [id]
    );
    return (rowCount ?? 0) > 0;
  } catch (err) {
    console.error("[Tablero] Error al eliminar etiqueta:", err);
    return false;
  }
}

// ── Adjuntos (JSONB en la tarjeta) ───────────────────────────────────────────

export async function agregarAdjuntoTarjeta(
  tarjetaId: string,
  data: AdjuntoInput,
  usuarioId: string
): Promise<TarjetaAdjunto | null> {
  try {
    const pool = await getDb();
    if (!pool) return null;
    const url = urlHttpSegura(data.url);
    if (!url) return null;
    const { rows } = await pool.query(
      `SELECT adjuntos FROM tarjetas_tablero WHERE id=$1 LIMIT 1`,
      [tarjetaId]
    );
    if (!rows.length) return null;
    const adjuntos = sanitizarAdjuntos(rows[0].adjuntos);
    if (adjuntos.length >= MAX_ADJUNTOS_TARJETA) return null;
    const nuevo: TarjetaAdjunto = {
      id: crypto.randomBytes(6).toString("hex"),
      tipo: data.tipo || inferirTipoAdjunto(url),
      nombre: data.nombre.trim().slice(0, 160) || "Enlace",
      url,
      thumbnailUrl: data.thumbnailUrl ? urlHttpSegura(data.thumbnailUrl) || undefined : undefined,
      subidoPor: usuarioId,
      subidoEn: new Date().toISOString(),
    };
    const { rowCount } = await pool.query(
      `UPDATE tarjetas_tablero SET adjuntos=$1::jsonb, actualizado_en=now() WHERE id=$2`,
      [JSON.stringify([...adjuntos, nuevo]), tarjetaId]
    );
    return (rowCount ?? 0) > 0 ? nuevo : null;
  } catch (err) {
    console.error("[Tablero] Error al agregar adjunto:", err);
    return null;
  }
}

export async function eliminarAdjuntoTarjeta(
  tarjetaId: string,
  adjuntoId: string
): Promise<boolean | null> {
  try {
    const pool = await getDb();
    if (!pool) return null;
    const { rows } = await pool.query(
      `SELECT adjuntos FROM tarjetas_tablero WHERE id=$1 LIMIT 1`,
      [tarjetaId]
    );
    if (!rows.length) return false;
    const adjuntos = sanitizarAdjuntos(rows[0].adjuntos);
    const restantes = adjuntos.filter((a) => a.id !== adjuntoId);
    if (restantes.length === adjuntos.length) return false;
    const { rowCount } = await pool.query(
      `UPDATE tarjetas_tablero SET adjuntos=$1::jsonb, actualizado_en=now() WHERE id=$2`,
      [JSON.stringify(restantes), tarjetaId]
    );
    return (rowCount ?? 0) > 0;
  } catch (err) {
    console.error("[Tablero] Error al eliminar adjunto:", err);
    return false;
  }
}

// ── Comentarios (JSONB en la tarjeta) ────────────────────────────────────────

export async function agregarComentarioTarjeta(
  tarjetaId: string,
  texto: string,
  autorId: string,
  autorNombre: string
): Promise<TarjetaComentario | null> {
  try {
    const pool = await getDb();
    if (!pool) return null;
    const { rows } = await pool.query(
      `SELECT comentarios FROM tarjetas_tablero WHERE id=$1 LIMIT 1`,
      [tarjetaId]
    );
    if (!rows.length) return null;
    const comentarios = sanitizarComentarios(rows[0].comentarios);
    if (comentarios.length >= MAX_COMENTARIOS_TARJETA) return null;
    const nuevo: TarjetaComentario = {
      id: crypto.randomBytes(6).toString("hex"),
      autorId,
      autorNombre: autorNombre.slice(0, 80) || "Usuario",
      texto: texto.slice(0, 2000),
      creadoEn: new Date().toISOString(),
      reacciones: [],
    };
    const { rowCount } = await pool.query(
      `UPDATE tarjetas_tablero SET comentarios=$1::jsonb, actualizado_en=now() WHERE id=$2`,
      [JSON.stringify([...comentarios, nuevo]), tarjetaId]
    );
    return (rowCount ?? 0) > 0 ? nuevo : null;
  } catch (err) {
    console.error("[Tablero] Error al agregar comentario:", err);
    return null;
  }
}

export async function actualizarComentarioTarjeta(
  tarjetaId: string,
  comentarioId: string,
  texto: string
): Promise<TarjetaComentario | null> {
  try {
    const pool = await getDb();
    if (!pool) return null;
    const { rows } = await pool.query(
      `SELECT comentarios FROM tarjetas_tablero WHERE id=$1 LIMIT 1`,
      [tarjetaId]
    );
    if (!rows.length) return null;
    const comentarios = sanitizarComentarios(rows[0].comentarios);
    const idx = comentarios.findIndex((c) => c.id === comentarioId);
    if (idx === -1) return null;
    const editado: TarjetaComentario = {
      ...comentarios[idx],
      texto: texto.slice(0, 2000),
      editadoEn: new Date().toISOString(),
    };
    comentarios[idx] = editado;
    const { rowCount } = await pool.query(
      `UPDATE tarjetas_tablero SET comentarios=$1::jsonb, actualizado_en=now() WHERE id=$2`,
      [JSON.stringify(comentarios), tarjetaId]
    );
    return (rowCount ?? 0) > 0 ? editado : null;
  } catch (err) {
    console.error("[Tablero] Error al actualizar comentario:", err);
    return null;
  }
}

export async function eliminarComentarioTarjeta(
  tarjetaId: string,
  comentarioId: string
): Promise<boolean | null> {
  try {
    const pool = await getDb();
    if (!pool) return null;
    const { rows } = await pool.query(
      `SELECT comentarios FROM tarjetas_tablero WHERE id=$1 LIMIT 1`,
      [tarjetaId]
    );
    if (!rows.length) return false;
    const comentarios = sanitizarComentarios(rows[0].comentarios);
    const restantes = comentarios.filter((c) => c.id !== comentarioId);
    if (restantes.length === comentarios.length) return false;
    const { rowCount } = await pool.query(
      `UPDATE tarjetas_tablero SET comentarios=$1::jsonb, actualizado_en=now() WHERE id=$2`,
      [JSON.stringify(restantes), tarjetaId]
    );
    return (rowCount ?? 0) > 0;
  } catch (err) {
    console.error("[Tablero] Error al eliminar comentario:", err);
    return false;
  }
}

/** Agrega o quita la reacción 👍 del actor en un comentario. */
export async function alternarReaccionComentario(
  tarjetaId: string,
  comentarioId: string,
  actorId: string
): Promise<TarjetaComentario | null> {
  try {
    const pool = await getDb();
    if (!pool) return null;
    const { rows } = await pool.query(
      `SELECT comentarios FROM tarjetas_tablero WHERE id=$1 LIMIT 1`,
      [tarjetaId]
    );
    if (!rows.length) return null;
    const comentarios = sanitizarComentarios(rows[0].comentarios);
    const idx = comentarios.findIndex((c) => c.id === comentarioId);
    if (idx === -1) return null;
    const actual = comentarios[idx];
    const reacciones = actual.reacciones.includes(actorId)
      ? actual.reacciones.filter((r) => r !== actorId)
      : [...actual.reacciones, actorId];
    const actualizado: TarjetaComentario = { ...actual, reacciones };
    comentarios[idx] = actualizado;
    const { rowCount } = await pool.query(
      `UPDATE tarjetas_tablero SET comentarios=$1::jsonb, actualizado_en=now() WHERE id=$2`,
      [JSON.stringify(comentarios), tarjetaId]
    );
    return (rowCount ?? 0) > 0 ? actualizado : null;
  } catch (err) {
    console.error("[Tablero] Error al reaccionar comentario:", err);
    return null;
  }
}

// ── Actividad ────────────────────────────────────────────────────────────────

export async function registrarActividadTarjeta(
  tarjetaId: string,
  usuarioNombre: string,
  texto: string
): Promise<boolean | null> {
  try {
    const pool = await getDb();
    if (!pool) return null;
    const { rows } = await pool.query(
      `SELECT actividad FROM tarjetas_tablero WHERE id=$1 LIMIT 1`,
      [tarjetaId]
    );
    if (!rows.length) return false;
    const actividad = sanitizarActividad(rows[0].actividad);
    const nueva: TarjetaActividad = {
      id: crypto.randomBytes(5).toString("hex"),
      usuarioNombre: usuarioNombre.slice(0, 80),
      texto: texto.slice(0, 200),
      creadoEn: new Date().toISOString(),
    };
    const siguiente = [...actividad, nueva].slice(-MAX_ACTIVIDAD_TARJETA);
    const { rowCount } = await pool.query(
      `UPDATE tarjetas_tablero SET actividad=$1::jsonb WHERE id=$2`,
      [JSON.stringify(siguiente), tarjetaId]
    );
    return (rowCount ?? 0) > 0;
  } catch (err) {
    console.error("[Tablero] Error al registrar actividad:", err);
    return false;
  }
}

// ── Hitos macro (referencia para el sidebar) ─────────────────────────────────

export async function listarHitosMacroProyecto(
  proyectoId: number
): Promise<Hito[] | null> {
  try {
    const pool = await getDb();
    if (!pool) return null;
    const { rows } = await pool.query(
      `SELECT h.id, h.proyecto_id, h.titulo, h.descripcion, h.estado, h.fecha,
              h.aprobado_por, h.aprobado_en, h.asignado_a,
              u.nombre AS asignado_nombre, h.checklist, h.orden
       FROM hitos h
       LEFT JOIN usuarios_panel u ON u.id = h.asignado_a
       WHERE h.proyecto_id=$1 ORDER BY h.orden, h.id`,
      [proyectoId]
    );
    return rows.map(mapHitoMacro);
  } catch (err) {
    console.error("[Tablero] Error al listar hitos macro:", err);
    return null;
  }
}

// ── Vista "Seguimiento" de Wilson (solo lectura) ─────────────────────────────

/**
 * Tableros activos de colaboradores con sus columnas, tarjetas activas,
 * etiquetas del proyecto e hitos macro. Sin proyectoId agrega todos.
 */
export async function obtenerSeguimientoTableros(
  proyectoId?: number
): Promise<TableroSeguimiento[] | null> {
  try {
    const pool = await getDb();
    if (!pool) return null;
    const where = ["u.activo=true"];
    const vals: unknown[] = [];
    if (proyectoId) {
      vals.push(proyectoId);
      where.push(`t.proyecto_id=$${vals.length}`);
    }
    const { rows } = await pool.query(
      `SELECT t.id, t.proyecto_id, t.usuario_id, t.nombre, t.fondo, t.creado_en,
              u.email, u.nombre AS usuario_nombre, u.rol, u.activo,
              u.creado_en AS usuario_creado_en,
              p.nombre AS proyecto_nombre
       FROM tableros_colaborador t
       JOIN usuarios_panel u ON u.id = t.usuario_id
       JOIN proyectos p ON p.id = t.proyecto_id
       WHERE ${where.join(" AND ")}
       ORDER BY p.nombre, u.nombre, t.id`,
      vals
    );

    const cacheEtiquetas = new Map<string, EtiquetaProyecto[]>();
    const cacheHitos = new Map<string, Hito[]>();
    const resultado: TableroSeguimiento[] = [];

    for (const r of rows) {
      const tablero = mapTablero(r);
      const pid = tablero.proyectoId;
      const columnas = (await listarColumnasTablero(tablero.id)) || [];
      const idsColumnas = new Set(columnas.map((c) => c.id));
      const tarjetas = (
        await listarTarjetasTablero(Number(pid), { archivada: false })
      )?.filter((t) => idsColumnas.has(t.columnaId)) || [];

      if (!cacheEtiquetas.has(pid)) {
        cacheEtiquetas.set(pid, (await listarEtiquetasProyecto(Number(pid))) || []);
      }
      if (!cacheHitos.has(pid)) {
        cacheHitos.set(pid, (await listarHitosMacroProyecto(Number(pid))) || []);
      }

      const colaborador: UsuarioPanel = {
        id: String(r.usuario_id),
        email: String(r.email || ""),
        nombre: String(r.usuario_nombre || r.email || "Colaborador"),
        rol: (r.rol === "owner" ? "owner" : "colaborador") as RolPanel,
        activo: r.activo !== false,
        creadoEn: isoDesde(r.usuario_creado_en),
      };

      resultado.push({
        tablero,
        proyectoId: pid,
        proyectoNombre: String(r.proyecto_nombre || ""),
        colaborador,
        columnas,
        tarjetas,
        etiquetas: cacheEtiquetas.get(pid) || [],
        hitosMacro: cacheHitos.get(pid) || [],
      });
    }
    return resultado;
  } catch (err) {
    console.error("[Tablero] Error al obtener seguimiento:", err);
    return null;
  }
}

/** Utilidad para saber si un título de columna es de tipo «Hecho». */
export function columnaEsHecha(titulo: string): boolean {
  return esColumnaHecha(titulo);
}
