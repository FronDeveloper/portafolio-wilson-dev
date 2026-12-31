/**
 * QA de permisos del colaborador — protocolo ruta por ruta.
 *
 * Ejecuta con una sesión REAL de colaborador (la cuenta de tu compañero de
 * equipo, o una de prueba) y verifica que cada ruta haga exactamente lo que
 * dice la matriz de permisos: los módulos comerciales/financieros deben dar
 * 401/403, y la lectura de proyectos no debe filtrar pagos, contratos,
 * facturas ni el valor total.
 *
 * Uso (contra producción o preview, tras desplegar los parches):
 *
 *   BASE_URL=https://indexxel.com \
 *   COLAB_EMAIL=correo@del-colaborador.com \
 *   COLAB_PASSWORD=su-contraseña \
 *   node scripts/qa-permisos-colaborador.mjs
 *
 * Con CREATE_TEST_DATA=1 crea además un hito y un documento de prueba para
 * verificar los caminos positivos (después los borra Wilson desde el panel).
 * Sin esa variable, solo ejecuta comprobaciones que no modifican datos.
 */

const BASE = (process.env.BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const EMAIL = process.env.COLAB_EMAIL || "";
const PASSWORD = process.env.COLAB_PASSWORD || "";
const CREAR_DATOS = process.env.CREATE_TEST_DATA === "1";

if (!EMAIL || !PASSWORD) {
  console.error("Faltan COLAB_EMAIL y COLAB_PASSWORD en el entorno.");
  process.exit(2);
}

const resultados = [];
let cookie = "";

async function pedir(metodo, ruta, cuerpo) {
  const res = await fetch(BASE + ruta, {
    method: metodo,
    headers: {
      "Content-Type": "application/json",
      ...(cookie ? { cookie } : {}),
    },
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
    redirect: "manual",
  });
  const texto = await res.text();
  let datos = null;
  try {
    datos = JSON.parse(texto);
  } catch {}
  return { status: res.status, datos };
}

function verificar(nombre, condicion, detalle) {
  resultados.push({ nombre, ok: !!condicion, detalle: detalle || "" });
  console.log(`${condicion ? "PASS" : "FAIL"} · ${nombre}${detalle ? ` — ${detalle}` : ""}`);
}

// ── 1. Login real de colaborador ─────────────────────────────────────────────
const login = await fetch(BASE + "/api/panel/login", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
});
const setCookie = login.headers.get("set-cookie") || "";
cookie = setCookie.split(";")[0];
if (!login.ok || !cookie) {
  console.error("No se pudo iniciar sesión como colaborador:", login.status);
  process.exit(2);
}
verificar("login colaborador devuelve cookie", !!cookie, `HTTP ${login.status}`);

// ── 2. Lectura de proyectos: solo asignados y sin datos comerciales ─────────
const proyectos = await pedir("GET", "/api/panel/proyectos");
verificar("GET /proyectos responde 200", proyectos.status === 200, `HTTP ${proyectos.status}`);
const lista = proyectos.datos?.proyectos || [];
verificar("la respuesta declara rol colaborador", proyectos.datos?.rol === "colaborador", String(proyectos.datos?.rol));

let fugas = [];
for (const p of lista) {
  if (p.valorTotal !== 0) fugas.push(`${p.nombre}: valorTotal=${p.valorTotal}`);
  if (Array.isArray(p.pagos) && p.pagos.length > 0) fugas.push(`${p.nombre}: ${p.pagos.length} pago(s) visibles`);
  for (const d of p.documentos || []) {
    if (d.tipo === "contrato" || d.tipo === "factura") fugas.push(`${p.nombre}: documento ${d.tipo} visible`);
  }
}
verificar("sin valorTotal, pagos, contratos ni facturas", fugas.length === 0, fugas.join(" | ") || `${lista.length} proyecto(s) revisados`);

// ── 3. Módulos prohibidos: todo debe dar 401/403 ────────────────────────────
const prohibidas = [
  ["POST", "/api/panel/proyectos", { cliente: "x", nombre: "x" }, 403],
  ["PATCH", "/api/panel/proyectos", { id: 1, cliente: "x", nombre: "x" }, 403],
  ["DELETE", "/api/panel/proyectos", { id: 1 }, 403],
  ["POST", "/api/panel/proyectos/pagos", { proyectoId: 1, concepto: "x", monto: 1 }, 401],
  ["PATCH", "/api/panel/proyectos/pagos", { id: 1, concepto: "x", monto: 1 }, 401],
  ["DELETE", "/api/panel/proyectos/pagos", { id: 1 }, 401],
  ["GET", "/api/panel/config-pagos", null, 401],
  ["PUT", "/api/panel/config-pagos", { banco: "x" }, 401],
  ["GET", "/api/panel/usuarios", null, 401],
  ["POST", "/api/panel/usuarios", { nombre: "x", email: "x@x.co" }, 401],
  ["PATCH", "/api/panel/usuarios", { id: 1, activo: false }, 401],
  ["GET", "/api/panel/leads", null, 401],
  ["GET", "/api/panel/crm/dashboard", null, 401],
  ["GET", "/api/panel/crm/leads", null, 401],
  ["GET", "/api/panel/crm/tareas", null, 401],
  ["POST", "/api/panel/generate", { clientName: "x", need: "xxxxxxxxxx" }, 401],
];
for (const [metodo, ruta, cuerpo, esperado] of prohibidas) {
  const r = await pedir(metodo, ruta, cuerpo);
  verificar(`${metodo} ${ruta}`, r.status === esperado, `HTTP ${r.status} (esperado ${esperado})`);
}

// ── 4. Hitos: nunca «completado», nunca borrar ───────────────────────────────
const proyectoConHitos = lista.find((p) => p.hitos?.length > 0);
let hitoPrueba = proyectoConHitos?.hitos?.[0];

if (!hitoPrueba && CREAR_DATOS && lista.length > 0) {
  const directo = await pedir("POST", "/api/panel/proyectos/hitos", {
    proyectoId: lista[0].id,
    titulo: "QA permisos — no debe crearse",
    estado: "completado",
  });
  verificar("POST /hitos directo a «completado» bloqueado", directo.status === 403, `HTTP ${directo.status}`);

  const creado = await pedir("POST", "/api/panel/proyectos/hitos", {
    proyectoId: lista[0].id,
    titulo: "QA permisos — Wilson puede borrarlo",
    estado: "pendiente",
  });
  verificar("POST /hitos crea hito normal en proyecto asignado", creado.status === 200, `HTTP ${creado.status}`);

  if (creado.status === 200 && creado.datos?.id) {
    const hid = creado.datos.id;
    const base = { id: hid, titulo: "QA permisos — Wilson puede borrarlo", descripcion: "", fecha: "", asignadoA: "" };
    const sinCompletar = await pedir("PATCH", "/api/panel/proyectos/hitos", {
      ...base,
      estado: "pendiente",
      checklist: [{ id: "qa1", texto: "Ítem de prueba", hecho: false }],
    });
    verificar("PATCH /hitos guarda checklist", sinCompletar.status === 200, `HTTP ${sinCompletar.status}`);
    const aRevisionBloqueado = await pedir("PATCH", "/api/panel/proyectos/hitos", {
      ...base,
      estado: "en_revision",
      checklist: [{ id: "qa1", texto: "Ítem de prueba", hecho: false }],
    });
    verificar("PATCH a «En revisión» con checklist incompleto bloqueado", aRevisionBloqueado.status === 403, `HTTP ${aRevisionBloqueado.status}`);
    const itemHecho = await pedir("PATCH", "/api/panel/proyectos/hitos", {
      ...base,
      estado: "pendiente",
      checklist: [{ id: "qa1", texto: "Ítem de prueba", hecho: true }],
    });
    verificar("PATCH marca ítem del checklist", itemHecho.status === 200, `HTTP ${itemHecho.status}`);
    const aRevisionOk = await pedir("PATCH", "/api/panel/proyectos/hitos", {
      ...base,
      estado: "en_revision",
      checklist: [{ id: "qa1", texto: "Ítem de prueba", hecho: true }],
    });
    verificar("PATCH a «En revisión» con checklist completo permitido", aRevisionOk.status === 200, `HTTP ${aRevisionOk.status}`);
  }
  const recarga = await pedir("GET", "/api/panel/proyectos");
  hitoPrueba = (recarga.datos?.proyectos || []).find((p) => p.id === lista[0].id)?.hitos?.at(-1);
}

if (hitoPrueba) {
  const aCompletado = await pedir("PATCH", "/api/panel/proyectos/hitos", {
    id: hitoPrueba.id,
    titulo: hitoPrueba.titulo,
    descripcion: hitoPrueba.descripcion || "",
    estado: "completado",
    fecha: hitoPrueba.fecha || "",
    asignadoA: hitoPrueba.asignadoA || "",
  });
  verificar("PATCH /hitos a «completado» bloqueado", aCompletado.status === 403, `HTTP ${aCompletado.status}`);

  const borrar = await pedir("DELETE", "/api/panel/proyectos/hitos", { id: hitoPrueba.id });
  verificar("DELETE /hitos bloqueado", borrar.status === 403, `HTTP ${borrar.status}`);
} else {
  console.log("SKIP · hitos: no hay hitos en los proyectos asignados (usa CREATE_TEST_DATA=1 para crear uno).");
}

// ── 5. Documentos: contrato/factura prohibidos, borrado prohibido ────────────
if (lista.length > 0) {
  const doc = await pedir("POST", "/api/panel/proyectos/documentos", {
    proyectoId: lista[0].id,
    nombre: "QA permisos",
    tipo: "contrato",
    url: "https://example.com/contrato.pdf",
  });
  verificar("POST /documentos tipo «contrato» bloqueado", doc.status === 403, `HTTP ${doc.status}`);
  const docBorrar = await pedir("DELETE", "/api/panel/proyectos/documentos", {
    proyectoId: lista[0].id,
    id: "inexistente",
  });
  verificar("DELETE /documentos bloqueado", docBorrar.status === 403, `HTTP ${docBorrar.status}`);
}

// ── 5b. Tablero personal: rutas nuevas y límites de rol ──────────────────────
const seg = await pedir("GET", "/api/panel/tablero/seguimiento");
verificar("GET /tablero/seguimiento es exclusivo de Wilson", seg.status === 403, `HTTP ${seg.status}`);

const tableroAjeno = await pedir("GET", "/api/panel/tablero?proyectoId=999999");
verificar("GET /tablero de proyecto no asignado bloqueado", tableroAjeno.status === 403, `HTTP ${tableroAjeno.status}`);

const comentarioAjeno = await pedir("POST", "/api/panel/tablero/comentarios", {
  proyectoId: 999999,
  tarjetaId: "1",
  texto: "QA permisos",
});
verificar("POST /tablero/comentarios en proyecto no asignado bloqueado", comentarioAjeno.status === 403, `HTTP ${comentarioAjeno.status}`);

const etiquetasAjeno = await pedir("GET", "/api/panel/tablero/etiquetas?proyectoId=999999");
verificar("GET /tablero/etiquetas de proyecto no asignado bloqueado", etiquetasAjeno.status === 403, `HTTP ${etiquetasAjeno.status}`);

if (lista.length > 0) {
  const miTablero = await pedir("GET", `/api/panel/tablero?proyectoId=${lista[0].id}`);
  verificar("GET /tablero del proyecto asignado responde 200", miTablero.status === 200, `HTTP ${miTablero.status}`);
}

// ── 6. Revocación (opcional, con REVOCAR=1 Wilson desactiva antes de correr) ─
if (process.env.REVOCAR === "1") {
  const trasRevocar = await pedir("GET", "/api/panel/proyectos");
  verificar("cuenta desactivada → 401 en la siguiente petición", trasRevocar.status === 401, `HTTP ${trasRevocar.status}`);
}

// ── Resumen ──────────────────────────────────────────────────────────────────
const fallidas = resultados.filter((r) => !r.ok);
console.log(`\n${resultados.length - fallidas.length}/${resultados.length} comprobaciones correctas.`);
if (fallidas.length) {
  console.log("FALLAS:");
  for (const f of fallidas) console.log(` - ${f.nombre} ${f.detalle}`);
  process.exit(1);
}
console.log("Todo el protocolo de permisos se cumple.");
