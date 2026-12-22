/**
 * Persistencia del CRM comercial de Indexxel (SERVER-ONLY).
 *
 * Usa SIEMPRE DATABASE_URL (Neon/Supabase remoto) con el mismo patrón
 * opcional que lib/leads-db.ts: sin BD nada se rompe y las funciones
 * devuelven null. Nunca conecta a una PostgreSQL local.
 *
 * Las tablas se crean automáticamente (CREATE TABLE IF NOT EXISTS) la
 * primera vez que hay conexión; no hay migraciones manuales.
 */
import type { Pool as PgPool } from "pg";
import {
  CRM_ESTADOS,
  type CrmDashboard,
  type CrmEstado,
  type CrmInteraccion,
  type CrmLead,
  type CrmOportunidad,
  type CrmTarea,
  type CrmTipoActividad,
  type CrmTipoTarea,
} from "@/lib/crm-shared";

let _pool: PgPool | null = null;
let _poolFailed = false;
let _schemaReady = false;

export function hayBaseCRM(): boolean {
  return !!process.env.DATABASE_URL;
}

async function getPool(): Promise<PgPool | null> {
  if (!hayBaseCRM()) return null;
  if (_poolFailed) return null;
  if (_pool) return _pool;
  try {
    const { Pool } = await import("pg");
    _pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false },
      max: 3,
      connectionTimeoutMillis: 8000,
    });
    return _pool;
  } catch (err) {
    console.error("[CRM] No se pudo inicializar Postgres:", err);
    _poolFailed = true;
    return null;
  }
}

async function ensureSchema(pool: PgPool): Promise<void> {
  if (_schemaReady) return;
  const statements = [
    `CREATE TABLE IF NOT EXISTS crm_leads (
      id BIGSERIAL PRIMARY KEY,
      creado_en TIMESTAMPTZ NOT NULL DEFAULT now(),
      origen TEXT NOT NULL DEFAULT 'manual',
      nombre TEXT NOT NULL,
      empresa TEXT NOT NULL DEFAULT '',
      cargo TEXT NOT NULL DEFAULT '',
      telefono TEXT NOT NULL DEFAULT '',
      whatsapp TEXT NOT NULL DEFAULT '',
      email TEXT NOT NULL DEFAULT '',
      pais TEXT NOT NULL DEFAULT '',
      ciudad TEXT NOT NULL DEFAULT '',
      tipo_negocio TEXT NOT NULL DEFAULT '',
      sector TEXT NOT NULL DEFAULT '',
      sitio_web TEXT NOT NULL DEFAULT '',
      servicio TEXT NOT NULL DEFAULT '',
      etapa_proyecto TEXT NOT NULL DEFAULT '',
      problema TEXT NOT NULL DEFAULT '',
      descripcion TEXT NOT NULL DEFAULT '',
      presupuesto TEXT NOT NULL DEFAULT '',
      urgencia TEXT NOT NULL DEFAULT '',
      fecha_estimada TEXT NOT NULL DEFAULT '',
      canal TEXT NOT NULL DEFAULT '',
      campania TEXT NOT NULL DEFAULT '',
      anuncio TEXT NOT NULL DEFAULT '',
      referencia TEXT NOT NULL DEFAULT '',
      utm JSONB NOT NULL DEFAULT '{}',
      landing TEXT NOT NULL DEFAULT '',
      primera_visita TIMESTAMPTZ,
      pagina_entrada TEXT NOT NULL DEFAULT '',
      estado TEXT NOT NULL DEFAULT 'nuevo',
      prioridad TEXT NOT NULL DEFAULT 'media',
      responsable TEXT NOT NULL DEFAULT '',
      notas TEXT NOT NULL DEFAULT '',
      diagnostico JSONB NOT NULL DEFAULT '{}',
      consentimiento BOOLEAN NOT NULL DEFAULT false,
      consentimiento_finalidad TEXT NOT NULL DEFAULT '',
      ultimo_contacto TIMESTAMPTZ,
      proxima_actividad TIMESTAMPTZ,
      archivado BOOLEAN NOT NULL DEFAULT false,
      archivado_en TIMESTAMPTZ
    )`,
    `ALTER TABLE crm_leads ADD COLUMN IF NOT EXISTS etapa_proyecto TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE crm_leads ADD COLUMN IF NOT EXISTS archivado BOOLEAN NOT NULL DEFAULT false`,
    `ALTER TABLE crm_leads ADD COLUMN IF NOT EXISTS archivado_en TIMESTAMPTZ`,
    `CREATE INDEX IF NOT EXISTS crm_leads_estado_idx ON crm_leads (estado)`,
    `CREATE INDEX IF NOT EXISTS crm_leads_creado_idx ON crm_leads (creado_en DESC)`,
    `CREATE TABLE IF NOT EXISTS crm_interacciones (
      id BIGSERIAL PRIMARY KEY,
      lead_id BIGINT NOT NULL REFERENCES crm_leads(id) ON DELETE CASCADE,
      tipo TEXT NOT NULL,
      fecha_hora TIMESTAMPTZ NOT NULL DEFAULT now(),
      descripcion TEXT NOT NULL DEFAULT '',
      resultado TEXT NOT NULL DEFAULT '',
      responsable TEXT NOT NULL DEFAULT '',
      proxima_accion TEXT NOT NULL DEFAULT '',
      creado_en TIMESTAMPTZ NOT NULL DEFAULT now()
    )`,
    `CREATE INDEX IF NOT EXISTS crm_interacciones_lead_idx ON crm_interacciones (lead_id, fecha_hora DESC)`,
    `CREATE TABLE IF NOT EXISTS crm_tareas (
      id BIGSERIAL PRIMARY KEY,
      lead_id BIGINT NOT NULL REFERENCES crm_leads(id) ON DELETE CASCADE,
      tipo TEXT NOT NULL,
      titulo TEXT NOT NULL DEFAULT '',
      descripcion TEXT NOT NULL DEFAULT '',
      fecha_hora TIMESTAMPTZ NOT NULL,
      estado TEXT NOT NULL DEFAULT 'pendiente',
      responsable TEXT NOT NULL DEFAULT '',
      creado_en TIMESTAMPTZ NOT NULL DEFAULT now()
    )`,
    `CREATE INDEX IF NOT EXISTS crm_tareas_fecha_idx ON crm_tareas (fecha_hora)`,
    `CREATE TABLE IF NOT EXISTS crm_oportunidades (
      id BIGSERIAL PRIMARY KEY,
      lead_id BIGINT NOT NULL REFERENCES crm_leads(id) ON DELETE CASCADE,
      nombre TEXT NOT NULL,
      servicio TEXT NOT NULL DEFAULT '',
      descripcion TEXT NOT NULL DEFAULT '',
      valor_estimado NUMERIC(14,2) NOT NULL DEFAULT 0,
      valor_cotizado NUMERIC(14,2) NOT NULL DEFAULT 0,
      estado TEXT NOT NULL DEFAULT 'abierta',
      fecha_envio TEXT NOT NULL DEFAULT '',
      fecha_cierre_estimada TEXT NOT NULL DEFAULT '',
      motivo_perdida TEXT NOT NULL DEFAULT '',
      creado_en TIMESTAMPTZ NOT NULL DEFAULT now()
    )`,
    `CREATE TABLE IF NOT EXISTS crm_consentimientos (
      id BIGSERIAL PRIMARY KEY,
      lead_id BIGINT NOT NULL REFERENCES crm_leads(id) ON DELETE CASCADE,
      finalidad TEXT NOT NULL DEFAULT '',
      autorizado BOOLEAN NOT NULL DEFAULT false,
      fecha TIMESTAMPTZ NOT NULL DEFAULT now(),
      preferencias JSONB NOT NULL DEFAULT '{}'
    )`,
  ];
  for (const sql of statements) await pool.query(sql);
  _schemaReady = true;
}

// ── Utilidades ────────────────────────────────────────────────────────────────

type Row = Record<string, unknown>;

const txt = (v: unknown, max = 2000): string =>
  typeof v === "string" ? v.slice(0, max) : v == null ? "" : String(v).slice(0, max);
const num = (v: unknown): number => Number(v ?? 0) || 0;
const iso = (v: unknown): string | null => {
  if (!v) return null;
  const d = new Date(v as string);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
};
const json = (v: unknown): Record<string, string> =>
  v && typeof v === "object" && !Array.isArray(v)
    ? (v as Record<string, string>)
    : {};

function mapLead(r: Row): CrmLead {
  const estado = txt(r.estado) as CrmEstado;
  const prioridad = txt(r.prioridad, 20);
  return {
    id: num(r.id),
    creadoEn: iso(r.creado_en) || new Date().toISOString(),
    origen: txt(r.origen, 40),
    nombre: txt(r.nombre, 120),
    empresa: txt(r.empresa, 120),
    cargo: txt(r.cargo, 120),
    telefono: txt(r.telefono, 40),
    whatsapp: txt(r.whatsapp, 40),
    email: txt(r.email, 160),
    pais: txt(r.pais, 60),
    ciudad: txt(r.ciudad, 80),
    tipoNegocio: txt(r.tipo_negocio, 120),
    sector: txt(r.sector, 120),
    sitioWeb: txt(r.sitio_web, 200),
    servicio: txt(r.servicio, 120),
    etapaProyecto: txt(r.etapa_proyecto, 160),
    problema: txt(r.problema),
    descripcion: txt(r.descripcion),
    presupuesto: txt(r.presupuesto, 120),
    urgencia: txt(r.urgencia, 60),
    fechaEstimada: txt(r.fecha_estimada, 120),
    canal: txt(r.canal, 120),
    campania: txt(r.campania, 120),
    anuncio: txt(r.anuncio, 120),
    referencia: txt(r.referencia, 160),
    utm: json(r.utm),
    landing: txt(r.landing, 200),
    primeraVisita: iso(r.primera_visita),
    paginaEntrada: txt(r.pagina_entrada, 200),
    estado: CRM_ESTADOS.some((e) => e.id === estado) ? estado : "nuevo",
    prioridad: ["alta", "media", "baja"].includes(prioridad)
      ? (prioridad as CrmLead["prioridad"])
      : "media",
    responsable: txt(r.responsable, 120),
    notas: txt(r.notas),
    diagnostico: json(r.diagnostico),
    consentimiento: Boolean(r.consentimiento),
    consentimientoFinalidad: txt(r.consentimiento_finalidad, 200),
    ultimoContacto: iso(r.ultimo_contacto),
    proximaActividad: iso(r.proxima_actividad),
    archivado: Boolean(r.archivado),
    archivadoEn: iso(r.archivado_en),
  };
}

function mapInteraccion(r: Row): CrmInteraccion {
  return {
    id: num(r.id),
    leadId: num(r.lead_id),
    tipo: txt(r.tipo, 30) as CrmTipoActividad,
    fechaHora: iso(r.fecha_hora) || new Date().toISOString(),
    descripcion: txt(r.descripcion),
    resultado: txt(r.resultado),
    responsable: txt(r.responsable, 120),
    proximaAccion: txt(r.proxima_accion),
    creadoEn: iso(r.creado_en) || new Date().toISOString(),
  };
}

function mapTarea(r: Row): CrmTarea {
  const estado = txt(r.estado, 20);
  return {
    id: num(r.id),
    leadId: num(r.lead_id),
    leadNombre: txt(r.lead_nombre, 120),
    tipo: txt(r.tipo, 40) as CrmTipoTarea,
    titulo: txt(r.titulo, 200),
    descripcion: txt(r.descripcion),
    fechaHora: iso(r.fecha_hora) || new Date().toISOString(),
    estado: (["pendiente", "hecha", "cancelada"].includes(estado)
      ? estado
      : "pendiente") as CrmTarea["estado"],
    responsable: txt(r.responsable, 120),
    creadoEn: iso(r.creado_en) || new Date().toISOString(),
  };
}

function mapOportunidad(r: Row): CrmOportunidad {
  return {
    id: num(r.id),
    leadId: num(r.lead_id),
    nombre: txt(r.nombre, 200),
    servicio: txt(r.servicio, 120),
    descripcion: txt(r.descripcion),
    valorEstimado: num(r.valor_estimado),
    valorCotizado: num(r.valor_cotizado),
    estado: txt(r.estado, 40),
    fechaEnvio: txt(r.fecha_envio, 20),
    fechaCierreEstimada: txt(r.fecha_cierre_estimada, 20),
    motivoPerdida: txt(r.motivo_perdida),
    creadoEn: iso(r.creado_en) || new Date().toISOString(),
  };
}

// ── Leads ─────────────────────────────────────────────────────────────────────

export type CrmLeadInput = Partial<Omit<CrmLead, "id" | "creadoEn">> & {
  nombre: string;
};

const COLUMNAS_LEAD: Record<string, string> = {
  nombre: "nombre",
  empresa: "empresa",
  cargo: "cargo",
  telefono: "telefono",
  whatsapp: "whatsapp",
  email: "email",
  pais: "pais",
  ciudad: "ciudad",
  tipoNegocio: "tipo_negocio",
  sector: "sector",
  sitioWeb: "sitio_web",
  servicio: "servicio",
  etapaProyecto: "etapa_proyecto",
  problema: "problema",
  descripcion: "descripcion",
  presupuesto: "presupuesto",
  urgencia: "urgencia",
  fechaEstimada: "fecha_estimada",
  canal: "canal",
  campania: "campania",
  anuncio: "anuncio",
  referencia: "referencia",
  utm: "utm",
  landing: "landing",
  primeraVisita: "primera_visita",
  paginaEntrada: "pagina_entrada",
  estado: "estado",
  prioridad: "prioridad",
  responsable: "responsable",
  notas: "notas",
  diagnostico: "diagnostico",
  consentimiento: "consentimiento",
  consentimientoFinalidad: "consentimiento_finalidad",
  ultimoContacto: "ultimo_contacto",
  proximaActividad: "proxima_actividad",
  origen: "origen",
  archivado: "archivado",
  archivadoEn: "archivado_en",
};

function valorColumna(clave: string, valor: unknown): unknown {
  if (clave === "utm" || clave === "diagnostico") return JSON.stringify(valor || {});
  if (clave === "consentimiento" || clave === "archivado") return Boolean(valor);
  if (
    clave === "primeraVisita" ||
    clave === "ultimoContacto" ||
    clave === "proximaActividad" ||
    clave === "archivadoEn"
  ) {
    return valor ? iso(valor) : null;
  }
  return txt(valor, clave === "notas" || clave === "descripcion" || clave === "problema" ? 8000 : 400);
}

export async function crearLeadCRM(input: CrmLeadInput): Promise<CrmLead | null> {
  try {
    const pool = await getPool();
    if (!pool) return null;
    await ensureSchema(pool);
    const claves = Object.keys(input).filter(
      (k) => COLUMNAS_LEAD[k] && input[k as keyof CrmLeadInput] !== undefined
    );
    if (!claves.includes("nombre")) claves.push("nombre");
    const columnas = claves.map((k) => COLUMNAS_LEAD[k]);
    const valores = claves.map((k) =>
      valorColumna(k, input[k as keyof CrmLeadInput] ?? "")
    );
    const params = valores.map((_, i) => `$${i + 1}`);
    const { rows } = await pool.query(
      `INSERT INTO crm_leads (${columnas.join(", ")})
       VALUES (${params.join(", ")}) RETURNING *`,
      valores
    );
    const lead = mapLead(rows[0] as Row);
    if (lead.consentimiento) {
      await pool.query(
        `INSERT INTO crm_consentimientos (lead_id, finalidad, autorizado)
         VALUES ($1, $2, true)`,
        [lead.id, lead.consentimientoFinalidad || "Gestión comercial y contacto"]
      );
    }
    return lead;
  } catch (err) {
    console.error("[CRM] Error al crear lead:", err);
    return null;
  }
}

export async function listarLeadsCRM(filtros: {
  q?: string;
  estado?: string;
  limite?: number;
  incluirArchivados?: boolean;
  soloArchivados?: boolean;
} = {}): Promise<CrmLead[] | null> {
  try {
    const pool = await getPool();
    if (!pool) return null;
    await ensureSchema(pool);
    const where: string[] = [];
    const params: unknown[] = [];
    if (filtros.soloArchivados) {
      where.push(`archivado = true`);
    } else if (!filtros.incluirArchivados) {
      where.push(`archivado = false`);
    }
    if (filtros.estado && CRM_ESTADOS.some((e) => e.id === filtros.estado)) {
      params.push(filtros.estado);
      where.push(`estado = $${params.length}`);
    }
    if (filtros.q) {
      params.push(`%${filtros.q.slice(0, 100)}%`);
      const p = `$${params.length}`;
      where.push(
        `(nombre ILIKE ${p} OR empresa ILIKE ${p} OR email ILIKE ${p} OR whatsapp ILIKE ${p}
          OR telefono ILIKE ${p} OR servicio ILIKE ${p} OR tipo_negocio ILIKE ${p}
          OR etapa_proyecto ILIKE ${p} OR descripcion ILIKE ${p} OR problema ILIKE ${p})`
      );
    }
    params.push(Math.min(Math.max(filtros.limite || 200, 1), 500));
    const { rows } = await pool.query(
      `SELECT * FROM crm_leads
       ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
       ORDER BY creado_en DESC LIMIT $${params.length}`,
      params
    );
    return rows.map((r) => mapLead(r as Row));
  } catch (err) {
    console.error("[CRM] Error al listar leads:", err);
    return null;
  }
}

export async function obtenerLeadCRM(
  id: number
): Promise<{
  lead: CrmLead;
  interacciones: CrmInteraccion[];
  tareas: CrmTarea[];
  oportunidades: CrmOportunidad[];
  consentimientos: { id: number; finalidad: string; autorizado: boolean; fecha: string }[];
} | null> {
  try {
    const pool = await getPool();
    if (!pool) return null;
    await ensureSchema(pool);
    const [leadR, intR, tarR, oppR, conR] = await Promise.all([
      pool.query(`SELECT * FROM crm_leads WHERE id=$1`, [id]),
      pool.query(
        `SELECT * FROM crm_interacciones WHERE lead_id=$1 ORDER BY fecha_hora DESC`,
        [id]
      ),
      pool.query(
        `SELECT t.*, l.nombre AS lead_nombre FROM crm_tareas t
         JOIN crm_leads l ON l.id=t.lead_id
         WHERE t.lead_id=$1 ORDER BY t.fecha_hora DESC`,
        [id]
      ),
      pool.query(
        `SELECT * FROM crm_oportunidades WHERE lead_id=$1 ORDER BY creado_en DESC`,
        [id]
      ),
      pool.query(
        `SELECT id, finalidad, autorizado, fecha FROM crm_consentimientos
         WHERE lead_id=$1 ORDER BY fecha DESC`,
        [id]
      ),
    ]);
    if (!leadR.rows.length) return null;
    return {
      lead: mapLead(leadR.rows[0] as Row),
      interacciones: intR.rows.map((r) => mapInteraccion(r as Row)),
      tareas: tarR.rows.map((r) => mapTarea(r as Row)),
      oportunidades: oppR.rows.map((r) => mapOportunidad(r as Row)),
      consentimientos: conR.rows.map((r) => ({
        id: num(r.id),
        finalidad: txt(r.finalidad),
        autorizado: Boolean(r.autorizado),
        fecha: iso(r.fecha) || "",
      })),
    };
  } catch (err) {
    console.error("[CRM] Error al obtener lead:", err);
    return null;
  }
}

export async function actualizarLeadCRM(
  id: number,
  patch: Partial<CrmLeadInput>
): Promise<boolean | null> {
  try {
    const pool = await getPool();
    if (!pool) return null;
    await ensureSchema(pool);
    const claves = Object.keys(patch).filter(
      (k) => COLUMNAS_LEAD[k] && patch[k as keyof CrmLeadInput] !== undefined
    );
    if (!claves.length) return true;
    const sets = claves.map(
      (k, i) => `${COLUMNAS_LEAD[k]} = $${i + 1}`
    );
    const valores = claves.map((k) =>
      valorColumna(k, patch[k as keyof CrmLeadInput])
    );
    valores.push(id);
    const { rowCount } = await pool.query(
      `UPDATE crm_leads SET ${sets.join(", ")} WHERE id=$${valores.length}`,
      valores
    );
    if ((rowCount ?? 0) > 0 && patch.consentimiento === true) {
      // Un solo registro de autorización vigente por lead (los permisos
      // comerciales no se duplican cada vez que se guarda la ficha).
      await pool.query(
        `INSERT INTO crm_consentimientos (lead_id, finalidad, autorizado)
         SELECT $1, $2, true
         WHERE NOT EXISTS (
           SELECT 1 FROM crm_consentimientos WHERE lead_id = $1 AND autorizado = true
         )`,
        [id, patch.consentimientoFinalidad || "Gestión comercial y contacto"]
      );
    }
    return (rowCount ?? 0) > 0;
  } catch (err) {
    console.error("[CRM] Error al actualizar lead:", err);
    return null;
  }
}

export async function eliminarLeadCRM(id: number): Promise<boolean | null> {
  try {
    const pool = await getPool();
    if (!pool) return null;
    await ensureSchema(pool);
    const { rowCount } = await pool.query(`DELETE FROM crm_leads WHERE id=$1`, [id]);
    return (rowCount ?? 0) > 0;
  } catch (err) {
    console.error("[CRM] Error al eliminar lead:", err);
    return null;
  }
}

// ── Interacciones, tareas y oportunidades ────────────────────────────────────

export async function crearInteraccionCRM(
  leadId: number,
  input: {
    tipo: CrmTipoActividad;
    fechaHora?: string;
    descripcion?: string;
    resultado?: string;
    responsable?: string;
    proximaAccion?: string;
  }
): Promise<boolean | null> {
  try {
    const pool = await getPool();
    if (!pool) return null;
    await ensureSchema(pool);
    await pool.query(
      `INSERT INTO crm_interacciones
        (lead_id, tipo, fecha_hora, descripcion, resultado, responsable, proxima_accion)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [
        leadId,
        input.tipo,
        input.fechaHora ? iso(input.fechaHora) : new Date().toISOString(),
        txt(input.descripcion),
        txt(input.resultado, 500),
        txt(input.responsable, 120),
        txt(input.proximaAccion, 500),
      ]
    );
    await pool.query(
      `UPDATE crm_leads SET ultimo_contacto = now() WHERE id=$1`,
      [leadId]
    );
    return true;
  } catch (err) {
    console.error("[CRM] Error al registrar interacción:", err);
    return null;
  }
}

export async function crearTareaCRM(
  leadId: number,
  input: {
    tipo: CrmTipoTarea;
    titulo?: string;
    descripcion?: string;
    fechaHora: string;
    responsable?: string;
  }
): Promise<boolean | null> {
  const fecha = iso(input.fechaHora);
  if (!fecha) return false;
  try {
    const pool = await getPool();
    if (!pool) return null;
    await ensureSchema(pool);
    await pool.query(
      `INSERT INTO crm_tareas (lead_id, tipo, titulo, descripcion, fecha_hora, responsable)
       VALUES ($1,$2,$3,$4,$5,$6)`,
      [
        leadId,
        input.tipo,
        txt(input.titulo, 200),
        txt(input.descripcion),
        fecha,
        txt(input.responsable, 120),
      ]
    );
    await pool.query(
      `UPDATE crm_leads SET proxima_actividad = $2 WHERE id=$1`,
      [leadId, fecha]
    );
    return true;
  } catch (err) {
    console.error("[CRM] Error al crear tarea:", err);
    return null;
  }
}

export async function actualizarTareaCRM(
  id: number,
  estado: "pendiente" | "hecha" | "cancelada"
): Promise<boolean | null> {
  try {
    const pool = await getPool();
    if (!pool) return null;
    await ensureSchema(pool);
    const { rowCount } = await pool.query(
      `UPDATE crm_tareas SET estado=$2 WHERE id=$1`,
      [id, estado]
    );
    return (rowCount ?? 0) > 0;
  } catch (err) {
    console.error("[CRM] Error al actualizar tarea:", err);
    return null;
  }
}

export async function listarTareasCRM(): Promise<CrmTarea[] | null> {
  try {
    const pool = await getPool();
    if (!pool) return null;
    await ensureSchema(pool);
    const { rows } = await pool.query(
      `SELECT t.*, l.nombre AS lead_nombre FROM crm_tareas t
       JOIN crm_leads l ON l.id=t.lead_id
       WHERE t.estado='pendiente' AND l.archivado = false
       ORDER BY t.fecha_hora ASC LIMIT 300`
    );
    return rows.map((r) => mapTarea(r as Row));
  } catch (err) {
    console.error("[CRM] Error al listar tareas:", err);
    return null;
  }
}

export async function crearOportunidadCRM(
  leadId: number,
  input: {
    nombre: string;
    servicio?: string;
    descripcion?: string;
    valorEstimado?: number;
    fechaCierreEstimada?: string;
  }
): Promise<boolean | null> {
  if (!input.nombre?.trim()) return false;
  try {
    const pool = await getPool();
    if (!pool) return null;
    await ensureSchema(pool);
    await pool.query(
      `INSERT INTO crm_oportunidades
        (lead_id, nombre, servicio, descripcion, valor_estimado, fecha_cierre_estimada)
       VALUES ($1,$2,$3,$4,$5,$6)`,
      [
        leadId,
        txt(input.nombre, 200),
        txt(input.servicio, 120),
        txt(input.descripcion),
        Math.max(0, Number(input.valorEstimado) || 0),
        txt(input.fechaCierreEstimada, 20),
      ]
    );
    return true;
  } catch (err) {
    console.error("[CRM] Error al crear oportunidad:", err);
    return null;
  }
}

// ── Dashboard ─────────────────────────────────────────────────────────────────

export async function obtenerDashboardCRM(): Promise<CrmDashboard | null> {
  try {
    const pool = await getPool();
    if (!pool) return null;
    await ensureSchema(pool);
    const [
      general,
      funnelR,
      tareasHoyR,
      proximasR,
      actividadR,
      serviciosR,
      canalesR,
      valorR,
    ] = await Promise.all([
      pool.query(
        `SELECT
           count(*)::int AS total,
           count(*) FILTER (WHERE creado_en >= date_trunc('day', now()))::int AS hoy,
           count(*) FILTER (WHERE creado_en >= now() - interval '7 days')::int AS semana,
           count(*) FILTER (WHERE estado='propuesta_enviada')::int AS propuestas,
           count(*) FILTER (WHERE estado='ganado')::int AS ganados,
           count(*) FILTER (WHERE estado='perdido')::int AS perdidos,
           count(*) FILTER (WHERE estado IN ('nuevo','pendiente_contacto')
             AND NOT EXISTS (SELECT 1 FROM crm_interacciones i WHERE i.lead_id=crm_leads.id))::int AS sin_respuesta
         FROM crm_leads
         WHERE archivado = false`
      ),
      pool.query(
        `SELECT estado, count(*)::int AS total FROM crm_leads
         WHERE archivado = false GROUP BY estado`
      ),
      pool.query(
        `SELECT t.*, l.nombre AS lead_nombre FROM crm_tareas t
         JOIN crm_leads l ON l.id=t.lead_id
         WHERE t.estado='pendiente' AND l.archivado = false
           AND t.fecha_hora <= (date_trunc('day', now()) + interval '1 day')
         ORDER BY t.fecha_hora ASC LIMIT 20`
      ),
      pool.query(
        `SELECT t.*, l.nombre AS lead_nombre FROM crm_tareas t
         JOIN crm_leads l ON l.id=t.lead_id
         WHERE t.estado='pendiente' AND l.archivado = false
           AND t.fecha_hora > (date_trunc('day', now()) + interval '1 day')
           AND t.fecha_hora <= (now() + interval '7 days')
         ORDER BY t.fecha_hora ASC LIMIT 20`
      ),
      pool.query(
        `SELECT i.id, i.lead_id, l.nombre AS lead_nombre, i.tipo,
                i.fecha_hora, i.descripcion
         FROM crm_interacciones i JOIN crm_leads l ON l.id=i.lead_id
         WHERE l.archivado = false
         ORDER BY i.fecha_hora DESC LIMIT 8`
      ),
      pool.query(
        `SELECT servicio AS nombre, count(*)::int AS total FROM crm_leads
         WHERE archivado = false AND servicio <> '' GROUP BY servicio ORDER BY total DESC LIMIT 6`
      ),
      pool.query(
        `SELECT CASE WHEN canal <> '' THEN canal ELSE origen END AS nombre,
                count(*)::int AS total
         FROM crm_leads WHERE archivado = false GROUP BY 1 ORDER BY total DESC LIMIT 6`
      ),
      pool.query(
        `SELECT COALESCE(SUM(o.valor_estimado),0)::float AS valor
         FROM crm_oportunidades o JOIN crm_leads l ON l.id = o.lead_id
         WHERE o.estado NOT IN ('ganada','perdida') AND l.archivado = false`
      ),
    ]);

    const g = general.rows[0] as Row;
    const total = num(g.total);
    const ganados = num(g.ganados);
    const porEstado = new Map<string, number>();
    funnelR.rows.forEach((r) =>
      porEstado.set(txt(r.estado), num(r.total))
    );

    return {
      leadsHoy: num(g.hoy),
      leadsSemana: num(g.semana),
      sinRespuesta: num(g.sin_respuesta),
      tareasPendientes: tareasHoyR.rows.length + proximasR.rows.length,
      propuestasPendientes: num(g.propuestas),
      valorEstimado: num(valorR.rows[0]?.valor),
      conversion: total ? Math.round((ganados / total) * 100) : 0,
      totalLeads: total,
      ganados,
      perdidos: num(g.perdidos),
      funnel: CRM_ESTADOS.map((e) => ({
        estado: e.id,
        label: e.label,
        total: porEstado.get(e.id) || 0,
      })),
      tareasHoy: tareasHoyR.rows.map((r) => mapTarea(r as Row)),
      proximasTareas: proximasR.rows.map((r) => mapTarea(r as Row)),
      actividad: actividadR.rows.map((r) => ({
        id: num(r.id),
        leadId: num(r.lead_id),
        leadNombre: txt(r.lead_nombre, 120),
        tipo: txt(r.tipo, 30),
        fechaHora: iso(r.fecha_hora) || "",
        descripcion: txt(r.descripcion),
      })),
      servicios: serviciosR.rows.map((r) => ({
        nombre: txt(r.nombre, 120),
        total: num(r.total),
      })),
      canales: canalesR.rows.map((r) => ({
        nombre: txt(r.nombre, 120),
        total: num(r.total),
      })),
    };
  } catch (err) {
    console.error("[CRM] Error al obtener dashboard:", err);
    return null;
  }
}
