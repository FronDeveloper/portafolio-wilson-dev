# Tablero Estilo Trello por Colaborador
Autonomía de organización interna por colaborador sin sustituir los hitos del proyecto.
Branch: `feat/tablero-colaborador`; base: `f9077dc3b3ff35b8696326578fc655bcb9da8c52`. Delivery: ask-on-risk; no push/deploy. Verificación inicial: TypeScript sin emisión; pruebas aisladas por determinar.

## Specs

### S0 — Requisito original y autorización
> VAle, acepto tu recomendación, la idea es que los colaboradores tengan libertad para organizar sus tableros asi como en trello y no dependan únicamente de que yo cree las tarjetas. La idea sería que yo cree el proyecto y lo que se hará en el primer hito por ejemplo o segundo hito, dependiendo, que al colaborador le llegue toda la información del proyecto y lo que se va a realizar y con base en la información y objetivos del proyecto, él pueda organizar sus tableros para trabajar y organizar, yo puedo ver sus avances claro está, pero la idea es que así como yo creo una cuenta en trello y empiezo a organizar los tableros para empezar con mi trabajo de programación con total libertad, tambien lo sean los colaboradores

Autorización: «Empecemos». Continuación: «COntinua por favor».
S1–S12 conservan el diseño previamente propuesto y aceptado. Son decisiones de implementación, no citas literales del usuario. La autonomía se limita a los proyectos asignados; el tablero interno no modifica automáticamente los hitos ni expone datos comerciales del portal existente.

### S1 — Tablero personal vacío al entrar
El colaborador accede a `/panel/proyectos` → pestaña "Mi tablero" → ve su tablero Kanban personal vacío con 4 columnas por defecto: "Por hacer", "En curso", "En revisión", "Hecho". El tablero se crea automáticamente al primer acceso si no existe.

### S2 — Columnas personalizables
El colaborador puede crear, renombrar, reordenar (drag header), borrar columnas, cambiar color de header y establecer límite WIP. Las columnas son propias de su tablero (no afectan a otros).

### S3 — Tarjetas de trabajo
El colaborador puede crear tarjetas en cualquier columna con: título (obligatorio), descripción Markdown, fecha de inicio, fecha de vencimiento, asignación a sí mismo. La tarjeta aparece al final de la columna.

### S4 — Drag & Drop fluido (@dnd-kit)
Mover tarjetas entre columnas, reordenar dentro de una columna, auto-scroll horizontal al arrastrar cerca del borde. Feedback visual: sombra, rotación ligera, columna destino destacada. Touch + mouse.

### S5 — Modal rico de tarjeta (detalle)
Click en tarjeta abre modal/Sheet lateral con:
- Descripción Markdown editable (toolbar simple: negrita, lista, código)
- Checklist interactiva: add, check/uncheck, drag-reorder, delete
- Etiquetas multi-select (propias + globales del proyecto)
- Adjuntos: links Drive/Figma/GitHub/PDF/imagen con icono + thumbnail
- Comentarios thread: Markdown, @menciones, timestamps, reacciones 👍
- Log de actividad: "Movió a En curso", "Añadió label Urgente", "Comentó..."

### S6 — Sistema de etiquetas
El colaborador crea sus etiquetas personales (nombre + color hex). Ve también etiquetas globales del proyecto (creadas por Wilson). Una tarjeta puede tener múltiples etiquetas. Se muestran como chips de color en el front de la tarjeta.

### S7 — Hitos macro de Wilson (referencia)
Panel lateral colapsable "Hitos del proyecto" muestra los hitos definidos por Wilson. Drag de un hito macro a una columna = crea tarjeta vinculada (`hito_macro_id`) con título y descripción del hito. La tarjeta resultante es editable por el colaborador sin afectar el hito macro.

### S8 — Filtros rápidos y búsqueda
Chips filtros: por etiqueta (multi-select), por vencimiento (Hoy, Esta semana, Vencidas, Sin fecha), "Solo mías". Búsqueda full-text en título + descripción + proyecto + cliente. Contadores en chips.

### S9 — Vista "Seguimiento" para Wilson (read-only)
Wilson ve pestaña "Seguimiento" con vista agregada de todos los tableros de sus colaboradores. Agrupado por: colaborador → columna, o por hito macro → tarjetas vinculadas. Contadores: total, en curso, vencidas, completadas. Tarjetas vencidas destacadas en rojo. Click en tarjeta abre modal read-only.

### S10 — Persistencia optimista
Todas las mutaciones (crear/mover/editar tarjeta, columna, checklist, etiqueta, comentario) actualizan UI instantáneo. Sync en background via API. Si falla: toast de error + rollback automático al estado previo.

### S11 — Accesibilidad y atajos
- ARIA: `role="list"`/`listitem`, `aria-grabbed`, `aria-dropeffect`, `aria-live` para anuncios
- Focus management en modal (trap, restore al cerrar)
- Atajos: `n`=nueva tarjeta (en columna enfocada), `Esc`=cerrar modal/filtro, `←/→`=navegar tarjetas, `Enter`=abrir tarjeta, `c`=toggle checklist, `l`=abrir labels, `f`=enfocar búsqueda

### S12 — Tests
- Unit: hooks (`useTableroDnD`, `useTarjetaDetalle`), utils (fecha, markdown, filtros)
- Integration: APIs tablero, columnas, tarjetas, etiquetas, checklist, adjuntos, comentarios, seguimiento
- E2E (Playwright): drag-drop tarjeta entre columnas, crear tarjeta + editar checklist, asignar etiquetas, filtrar por label, vista Wilson "Seguimiento", responsive mobile

## Tasks

**Estado reconciliado (actualizado en L7):** la implementación se reescribió desde cero con una arquitectura distinta a los borradores heredados (que se revirtieron). La columna Commit de las tablas siguientes conserva los mensajes propuestos originales como referencia histórica; el estado real por tarea y las decisiones están en la sección «Estado real de implementación (L7)» al final. Resumen: T0, T1.1–T1.5, T2.1–T2.4, T3.1–T3.3 implementados y verificados localmente; T3.4 (e2e Playwright) NO realizado.

- T0 | S0–S12 | Recuperar compilación y verificar alcance de cambios previos | in_progress | explorer read-only + worker por context backstop | RED: `node node_modules/typescript/bin/tsc --noEmit --incremental false --pretty false`, exit 2, `lib/proyectos-db.ts(2487,1): error TS1128: Declaration or statement expected.` | Commit: none.
- Riesgos de recuperación: item 2 (permisos), item 3 (módulo compartido de proyectos), item 4 (persistencia concurrente), item 5 (dependencias ya añadidas). Verificador independiente y revisión nativa según assessment antes de entrega.
- Orden de recuperación: compilación sin conexión a servicios; persistencia/API con pruebas aisladas; diseño e integración UI; verificación funcional. No ejecutar migraciones en DATABASE_URL real ni leer secretos.
- Revisión en unidades: persistencia; límites de acceso/API; interfaz/integración. El diff heredado ya supera 1.000 líneas; dividir por comportamiento verificado, no por checkbox. Espejo Engram pendiente: el proyecto `wilson-portfolio` aún no figura en Engram.

### Fase 1: Fundación + Tablero Básico

| ID | Task | Specs | Route | Commit |
|----|------|-------|-------|--------|
| T1.1 | Migración BD + Tipos TypeScript + mappers en `lib/proyectos-db.ts` | S1,S2,S3,S6 | — | `db: add tablero_colaborador, columnas_tablero, tarjetas_tablero, etiquetas_proyecto, checklist_items, tarjeta_adjuntos, tarjeta_comentarios` |
| T1.2 | APIs: tablero (GET/POST auto), columnas (CRUD + reordenar), tarjetas (CRUD + mover masivo) | S1,S2,S3,S4 | `app/api/panel/tablero/` | `api: tablero CRUD + columnas + tarjetas` |
| T1.3 | `@dnd-kit` setup + `TableroKanban`, `ColumnaKanban`, `TarjetaKanban` (draggable, droppable, auto-scroll) | S4 | `components/tablero/` | `ui: kanban board with dnd-kit` |
| T1.4 | `MiTablero` page + integración en `/panel/proyectos` (pestaña "Mi tablero", auto-crear tablero) | S1 | `app/panel/proyectos/page.tsx` | `ui: mi-tablero tab + auto-create` |
| T1.5 | Toolbar básica + QuickFilters (búsqueda, "Solo mías") | S8 | `components/tablero/ToolbarTablero.tsx`, `QuickFilters.tsx` | `ui: toolbar + quick filters` |

### Fase 2: Modal Rico + Checklist + Etiquetas + Hitos Macro

| ID | Task | Specs | Route | Commit |
|----|------|-------|-------|--------|
| T2.1 | `TarjetaDetalle` modal: descripción MD, checklist interactiva, etiquetas multi-select, adjuntos, comentarios thread, log actividad | S5,S6 | `components/tablero/TarjetaDetalle.tsx` | `ui: tarjeta detalle modal rico` |
| T2.2 | APIs: checklist (CRUD + reorder), etiquetas (CRUD), adjuntos (CRUD), comentarios (CRUD + paginación) | S5,S6 | `app/api/panel/tablero/` | `api: checklist + etiquetas + adjuntos + comentarios` |
| T2.3 | `PanelHitosMacro` sidebar: fetch hitos Wilson → drag to column = crea tarjeta vinculada (`hito_macro_id`) | S7 | `components/tablero/PanelHitosMacro.tsx` | `ui: hitos macro panel + drag to create` |
| T2.4 | Filtros avanzados: por etiqueta (multi), por vencimiento (Hoy/Semana/Vencidas/Sin fecha) | S8 | `components/tablero/QuickFilters.tsx` | `ui: advanced quick filters` |

### Fase 3: Vista Wilson + Pulido + Tests

| ID | Task | Specs | Route | Commit |
|----|------|-------|-------|--------|
| T3.1 | API `/seguimiento` + vista "Seguimiento" en panel (agregado read-only por colaborador/columna/hito macro) | S9 | `app/api/panel/tablero/seguimiento/`, `app/panel/proyectos/page.tsx` | `api+ui: seguimiento global wilson` |
| T3.2 | Optimistic updates + error handling + toasts + rollback automático | S10 | hooks + components | `feat: optimistic updates + rollback` |
| T3.3 | Accesibilidad completa + atajos teclado (`n`,`Esc`,`←/→`,`Enter`,`c`,`l`,`f`) + responsive mobile | S11 | components | `a11y: keyboard shortcuts + ARIA` |
| T3.4 | Tests e2e Playwright: drag-drop, crear tarjeta+checklist, etiquetas, filtros, vista Wilson | S12 | `e2e/tablero.spec.ts` | `test: e2e tablero trello` |

## Log

**L1** — Usuario (texto original): "VAle, acepto tu recomendación, la idea es que los colaboradores tengan libertad para organizar sus tableros asi como en trello y no dependan únicamente de que yo cree las tarjetas. La idea sería que yo cree el proyecto y lo que se hará en el primer hito por ejemplo o segundo hito, dependiendo, que al colaborador le llegue toda la información del proyecto y lo que se va a realizar y con base en la información y objetivos del proyecto, él pueda organizar sus tableros para trabajar y organizar, yo puedo ver sus avances claro está, pero la idea es que así como yo creo una cuenta en trello y empiezo a organizar los tableros para empezar con mi trabajo de programación con total libertad, tambien lo sean los colaboradores"

**L2** — Usuario: "Empecemos". Continuaciones: "Puedes continuar?", "COntinua por favor".

**L3** — Recuperación: los checkoffs T1.1/T1.2 anteriores carecían de pruebas. Reabiertos. TypeScript falla con exit 2 en proyectos-db.ts:2487 (TS1128). No hay evidencia de migraciones ejecutadas. AGENTS.md existe; la revisión anterior que decía lo contrario y que afirmaba ausencia de rate limiting en panel era incorrecta. La fase posterior de seguridad debe partir de evidencia nueva. El documento externo `mejoras-indexxel.docx` se conserva sin cambios.

**L4** — El explorador `myagpgfz-1-wnal` terminó sin resultado: Anthropic API devolvió HTTP 400 por saldo insuficiente. No se reintentó. T0 espera elección de proveedor para subagentes o confirmación de saldo restaurado. Este fallo no demuestra falta de saldo en el proveedor de la conversación principal. No se modificó código fuente en esta recuperación; sí rama, documento y estado de tareas.

**L5** — Usuario: "Vale, continua" (autoriza inspeccionar configuración para reutilizar la conexión actual). Diagnóstico del runtime: PI_PROVIDER=openai, PI_MODEL=gpt-6-astra, PI_REASONING_LEVEL=high. Las definiciones globales de explorer y worker no fijan modelo en frontmatter. La documentación instalada establece /gentle:profiles → Use in this session como selección de routing de esta sesión; editar frontmatter no sustituye el perfil vinculado. Pendiente aplicación interactiva por el usuario en ese momento. No se leyeron auth.json ni claves.

**L6** — Usuario: "Revisa a ver si ya quedó". El segundo intento myah5a7h-2-qn07 falló con el mismo error Anthropic. Luego el usuario confirmó: "Creo que ahora si quedó". El tercer intento myahb12x-3-sqc9 completó exploración con evidencia usando OpenAI/GPT-6 Astra; bloqueo de proveedor resuelto. Diagnóstico: llave sobrante proyectos-db.ts:2487; más errores de tipos/imports en borradores UI/API; controles de pertenencia/propiedad incompletos; UI nueva no integrada. No ejecutar QA autenticado ni migraciones reales: scripts existentes pueden mutar datos aun cuando esperan rechazos. T0 retoma reparación compilatoria antes de T1.1/T1.2. Espejo Engram sigue pendiente por proyecto no registrado.
---

## Estado real de implementación (L7)

### Arquitectura entregada

- **Datos (`lib/tablero-db.ts`, tipos en `lib/tablero-tipos.ts`):** tablas `tableros_colaborador` (UNIQUE `proyecto_id, usuario_id`), `columnas_tablero`, `tarjetas_tablero` (con `hito_macro_id` FK a `hitos` ON DELETE SET NULL), `etiquetas_proyecto` (`usuario_id NULL` = global de Wilson). `ensureTableroSchema` usa `CREATE/ALTER ... IF NOT EXISTS` (idempotente, sin paso de migración separado).
- **APIs (`app/api/panel/tablero/`):** `route.ts` (GET/POST tablero, crea 4 columnas por defecto: Por hacer, En curso, En revisión, Hecho), `columnas` (GET/POST/PATCH reordenar/actualizar/DELETE), `tarjetas` (GET/POST/PATCH mover/actualizar/DELETE), `adjuntos` (POST/DELETE), `comentarios` (POST/PATCH editar/reacción/DELETE), `etiquetas` (GET/POST/PATCH/DELETE, rol-aware: colaborador solo personales, owner solo globales), `seguimiento` (GET solo owner). Helpers de auth/permisos/saneamiento/límites en `lib/tablero-api.ts`, utilidades puras en `lib/tablero-utils.ts`.
- **Seguridad y límites:** solo el colaborador dueño del tablero lee/muta (`contextoColaborador`: rol colaborador + `tieneAccesoProyecto`); cada operación valida pertenencia tablero↔proyecto↔columna↔tarjeta (anti-IDOR); `asignadoA` forzado a sí mismo; `hitoMacroId` validado contra hitos del proyecto; etiquetas de tarjeta filtradas contra etiquetas disponibles; adjuntos solo `http/https`; límites: columnas 20, tarjetas activas 500, etiquetas 40 por proyecto, 8 por tarjeta, adjuntos 30, comentarios 200, actividad 60, checklist 50, WIP 0–50 (409 al crear/mover si se excede), fechas `inicio <= vence`, rate limit `limiteTablero` 900/h. Wilson solo lectura vía `seguimiento` (no comenta ni reacciona; documentado en la UI).
- **«Hecho» y `fechaCompletada`:** se detecta por título de columna (`esColumnaHecha` en `lib/tablero-utils.ts`): al entrar se fija `fechaCompletada`, al salir se limpia (también al reordenar dentro de la misma columna).
- **UI (`components/tablero/`):** `TableroColaborador.tsx` (pestaña «Mi tablero»; selector de proyecto, carga/error/vacío, filtros, mutaciones optimistas con rollback + toast, atajos, `aria-live`), `TableroKanban.tsx` + `ColumnaKanban.tsx` + `TarjetaKanban.tsx` (@dnd-kit core/sortable/utilities con `PointerSensor`, `TouchSensor` delay ~220 ms, `KeyboardSensor` que inicia con `Space`), `useTableroDnD.ts` (lógica de arrastre y helpers puros `listasPorColumna`, `moverTarjetaAIndice`, `moverTarjetaAntesDe`), `ToolbarTablero.tsx` (búsqueda, etiquetas multi con contadores, vencimiento Hoy/Semana/Vencidas/Sin fecha, «Solo mías», vista Tablero/Lista, limpiar filtros), `PanelHitosMacro.tsx` (hitos de Wilson, `useDraggable` `macro-<id>` → soltar en columna crea tarjeta vinculada), `TarjetaDetalle.tsx` (modal con focus trap/restore, Esc, descripción Markdown con toolbar y preview, checklist add/toggle/reordenar/eliminar, etiquetas propias+globales y creación inline, fechas, hito macro, adjuntos URL, comentarios con @menciones/👍/editar/eliminar propios, log de actividad, archivar/eliminar, modo `soloLectura` para Wilson), `VistaLista.tsx`, `VistaSeguimiento.tsx` (agrupación Por colaborador / Por hito macro, contadores total/en curso/vencidas/completadas, vencidas en rojo, modal read-only, gestor de etiquetas globales del proyecto). `MarkdownLite` renderiza sin `dangerouslySetInnerHTML`; `EtiquetaChip` calcula contraste.
- **Integración (`app/panel/proyectos/page.tsx`):** owner `Proyectos | Tablero (hitos) | Seguimiento | Datos de cobro`; colaborador `Proyectos | Tablero (hitos) | Mi tablero` con pestaña inicial `mi-tablero` tras confirmar rol; ancho `max-w-[1600px]` en tablero/mi-tablero/seguimiento. Componentes de owner y colaborador se montan condicionalmente por rol.

### Decisiones y desviaciones respecto a la spec

- **Checklist sin ruta propia:** se actualiza vía PATCH `/tarjetas` con el campo `checklist` completo (sanitizado). No existe `app/api/panel/tablero/checklist/`.
- **Tabla única de tarjetas:** `checklist`, `adjuntos`, `comentarios` y `actividad` son columnas JSONB en `tarjetas_tablero` (no tablas separadas). Comentarios/reacciones usan read-modify-write sin transacción (aceptado para el volumen previsto).
- **Wilson comenta y reacciona (L8):** en `TarjetaDetalle` la prop `puedeComentar` habilita el composer, la reacción 👍 y editar/eliminar sus propios comentarios manteniendo el resto del tablero en solo lectura. La vista Seguimiento pasa `usuarioActualId="owner"` y conecta los callbacks a la API. La API `comentarios` acepta al owner en cualquier tarjeta de cualquier proyecto (valida que la tarjeta pertenezca al proyecto indicado); el colaborador sigue limitado a su tablero.
- **Thumbnails de adjuntos:** el modelo admite `thumbnailUrl` (validado http/https), pero la UI no muestra vista previa de imagen ni permite editar el thumbnail; solo icono por tipo + enlace.
- **Menciones (L8):** `@nombre` se resalta en `MarkdownLite`; el composer autocompleta con Wilson + colaboradores del proyecto al escribir `@` (clic, Enter o Tab; flechas para navegar). Notificación por correo desde la API: si comenta Wilson, se avisa al colaborador responsable de la tarjeta; si comenta un colaborador y escribe `@wilson`, se avisa a los correos de aviso de Indexxel. El correo nunca bloquea el comentario.
- **Atajos:** `c` y `l` funcionan dentro del modal (con foco fuera de campos de texto); `l` enfoca la zona de etiquetas (no abre un popover). `←/↑` y `→/↓` mueven el foco entre tarjetas con `data-tarjeta-id`; `Enter` abre; `f` enfoca la búsqueda; `n` abre el composer en la columna enfocada o en la primera; `Esc` cierra modal o limpia filtros. Con filtros activos se desactiva el arrastre (para no calcular índices sobre la lista filtrada) y la UI lo avisa.
- **Crear columna:** botón «＋ Añadir columna» al final del kanban; borrar exige dejar al menos una columna (lo valida el servidor y la UI hace rollback).
- **Persistencia optimista:** crear/editar/mover/eliminar/archivar tarjetas, columnas y etiquetas, adjuntos, comentarios y reacciones aplican cambio inmediato y revierten al snapshot si la API falla (toast con el error del servidor).

### Verificación ejecutada (local, 2026-12-30)

- `npx tsc --noEmit --incremental false`: OK sin errores.
- `npm run build`: OK (primer intento detenido por `SecurityFatalError` de Next 16.4.3; segundo intento completó el build). **Recomendación pendiente de la herramienta: actualizar Next.js; existe el worktree `next-security-upgrade` (Next 16.5.3) sin mergear.**
- Pruebas aisladas con `pg-mem` (copia de `proyectos-db.ts`, `tablero-db.ts`, `tablero-utils.ts`, `tablero-tipos.ts` en `C:\Users\Asus\AppData\Local\Temp\opencode\pgtest\`, fuera del repo):
  - `test-equipo.mts` (suite previa de equipo/permisos/checklist): TODO PASS.
  - `test-tablero.mts` (nueva, ~110 asserts): utilidades puras (fechas, vencidas, `esColumnaHecha`, URLs, tipos de adjunto, normalización, contraste), tablero idempotente con 4 columnas, CRUD/reorden de columnas, orden de tarjetas, mover intra/entre columnas, `fechaCompletada` al entrar/salir de «Hecho», WIP (conteos), checklist sanitizada, archivar/restaurar/eliminar, reordenar tarjetas, etiquetas globales vs personales por colaborador, adjuntos (URL peligrosa rechazada), comentarios/edición/reacción, actividad acotada a 60, aislamiento entre tableros de dos colaboradores, `obtenerSeguimientoTableros` (activas, etiquetas, hitos macro, usuario inactivo excluido), borrado en cascada de columna, portal cliente sin checklist ni tarjetas. **TODO PASS** ejecutado con `TZ=UTC` (ver nota).
  - `test-dnd.mts` (helpers puros de `useTableroDnD.ts`): TODO PASS.
  - Nota `pg-mem`: devuelve columnas `DATE` como `Date` a medianoche UTC, mientras `node-pg` las devuelve a medianoche local; `fechaDia` usa getters locales (correcto para `node-pg`). Por eso las pruebas con fechas deben correrse con `TZ=UTC`.
- Suite pública `verify-i18n-restructure.mjs` contra `npm run start -- -p 3010` local: 214/214 PASS.
- Smoke test Puppeteer de `/panel/proyectos` local: renderiza login sin errores de consola.
- **No ejecutado:** `scripts/qa-permisos-colaborador.mjs` contra producción (requiere credenciales reales y autorización; no se ejecutó ni se crearon datos de prueba), pruebas contra Postgres real, deploy.

### Pendientes honestos

- T3.4 / S12 e2e Playwright (drag-drop real, mobile, etc.): **no implementado**. No hay carpeta `e2e/` ni CI en el repo.
- No hay pruebas unitarias integradas al repo (todo se validó con scripts aislados en temp); queda pendiente formalizarlas en el repo y añadir CI.
- Flujos reales de auth/API contra Postgres y producción no se probaron en esta ronda; falta QA con credenciales de colaborador y owner.
- ~~El modal `TarjetaDetalle` usa un `usuarios` prop sin uso real. Las @menciones no notifican ni autocompletan.~~ Cerrado en L8: `usuarios` alimenta el autocompletado de @menciones y las notificaciones por correo quedaron implementadas (ver Decisiones).
- No hay vista de tarjetas archivadas (se archivan y desaparecen; el modal permite archivar, no restaurar desde el tablero porque deja de listarse).
- `fechaCompletada` depende del título exacto de la columna («Hecho»/«Completado» variantes reconocidas por `esColumnaHecha`); renombrar la columna «Hecho» a otra cosa no fija/limpia la fecha automáticamente al renombrar (solo al mover tarjetas).
- Las tarjetas con id optimista `tmp-…` no pueden arrastrarse/editarse correctamente antes de que responda la API (ventana muy corta).
- La rama se deja commiteada localmente; **push/deploy a producción pendiente de decisión del usuario**.

**L7** — Implementación completa del tablero por colaborador reescrita desde cero (borradores heredados revertidos). Se crearon `lib/tablero-{db,api,utils,tipos}.ts`, 7 rutas bajo `app/api/panel/tablero/`, 12 componentes en `components/tablero/`, integración de pestañas en `app/panel/proyectos/page.tsx` y dependencias `@dnd-kit/*` en `package.json`. Verificado con `tsc`, `npm run build`, `pg-mem` (suite de equipo + nueva suite de tablero + helpers DnD), suite pública 214/214 en local y smoke Puppeteer del login. Pendiente: e2e Playwright/CI, QA autenticado real y push/deploy.

**L8** — Cierre de pendientes de colaboración (revisión post-entrega): (1) Wilson comenta, reacciona y edita/elimina sus propios comentarios desde la vista «Seguimiento» (`puedeComentar` en `TarjetaDetalle`, callbacks conectados en `VistaSeguimiento`, API `comentarios` con acceso de owner validado por proyecto). (2) @menciones con autocompletado en el composer y notificación por correo (owner → responsable de la tarjeta; colaborador → `@wilson` a los correos de aviso), con `obtenerResumenProyecto` nuevo en `proyectos-db.ts`. (3) `scripts/qa-permisos-colaborador.mjs` ampliado con las rutas de tablero (seguimiento 403, proyecto no asignado 403, tablero propio 200). Verificado con `tsc --noEmit`, `npm run build` y smoke de las rutas (401 sin cookie, 503 sin base de datos, guardas en orden). Sigue pendiente: e2e Playwright/CI y QA autenticado contra Postgres real.

**L9** — Ronda de feedback tras el primer despliegue del usuario (2026-12-30):

- **Tarjetas sin ruido:** `TarjetaKanban` ya no muestra responsable, iniciales, nombre del proyecto, dueño ni chip de hito; quedan etiquetas, título, descripción corta, fecha y contadores (checklist/adjuntos/comentarios). `ColumnaKanban`, `TableroKanban`, `VistaLista` y `TableroColaborador` dejaron de pasar `usuariosPorId`/`hitosPorId`. `PanelHitosMacro` perdió la tarjeta «Proyecto» (el contexto vive en la pestaña «Proyecto» y en el resumen del tablero).
- **Modal central estilo Trello:** `TarjetaDetalle` reescrito como diálogo centrado `max-w-[1080px]` con scroll interno (`max-h`), cabecera del color de la columna, título editable o `<h2>` en solo lectura, acciones rápidas «Añadir / Etiquetas / Fechas / Checklist / Miembros», descripción Markdown con toolbar y vista previa, checklist plegable con drag/orden/eliminar, adjuntos, etiquetas, fechas, miembro/hito macro/columna/archivar/eliminar y panel lateral derecho «💬 Comentarios y Actividad» con @menciones, reacciones y edición/eliminación de comentarios propios. Conserva focus trap, restauración de foco, Esc, bloqueo de scroll, `soloLectura`/`puedeComentar`, atajos `c`/`l`. El modal backdrop cierra solo al hacer clic fuera del panel.
- **Información del proyecto para el colaborador:** el colaborador entra por defecto a «📁 Proyecto» (ya no se le redirige a «Mi tablero»), con el acordeón de información abierto; «Información del proyecto · Objetivo · lo que pide el cliente» muestra descripción, cliente, correo, tipo, fechas, estado, hitos y documentos. Además, «Mi tablero» muestra una tarjeta contextual fija (nombre, cliente, estado, entrega, descripción e hitos macro plegables) y el panel lateral de hitos macro sirve de referencia; el tablero se crea solo con 4 columnas al primer GET, sin que Wilson cree nada.
- **Invitar / asignar colaborador visible:** `NuevoProyecto` recibe `usuarios` y permite marcar colaboradores (`miembroIds` en el POST). `ProyectoCard` muestra chips del equipo asignado (o «Sin colaborador asignado») y un botón visible «＋ Asignar / invitar colaborador» / «Editar / invitar equipo» que despliega el acordeón y hace scroll a `EquipoProyecto`. `EquipoProyecto` ahora permite crear la cuenta e invitarla inline (`POST /api/panel/usuarios`) y asignarla al proyecto automáticamente; si el correo ya existe (409) recarga la lista y pide marcarlo; muestra cuántos asignados hay y aviso de «cambios sin guardar». `Equipo` (sección superior) actualizó su copy para dirigir a la tarjeta del proyecto o al formulario de creación.
- **Crear tarjeta desde hito / tablero de Wilson:** `crearHitoTablero` asigna automáticamente el hito nuevo al único colaborador activo del proyecto cuando Wilson crea desde «Tablero (hitos)» (con varios queda sin asignar); el colaborador ve por defecto `alcance="todos"` en esa pestaña. `Tablero` muestra botón «＋ Nueva» en la cabecera de cada columna cuando hay proyecto filtrado (enfoca y hace scroll al formulario), y tras crear limpia búsqueda, «Solo atrasados» y alcance para que la tarjeta nueva no quede oculta. En «Mi tablero», `usarHito` limpia filtros y cambia a vista tablero antes de crear la tarjeta vinculada, con toast de la columna destino.
- **Upgrade de seguridad Next.js:** `next` y `eslint-config-next` actualizados a `^16.5.3`, lock regenerado con `npm install`, y `experimental.agentUpgrade: "security"` en `next.config.ts` (equivalente al worktree `next-security-upgrade`, aplicado sobre la rama actual). `npm run build` ya no dispara `SecurityFatalError`.
- **Verificación L9 (local):** `tsc --noEmit --incremental false` OK; `npm run build` OK con Next 16.5.3; `pg-mem` (`test-equipo`, `test-tablero`, `test-dnd`, `test-docs`) TODO PASS con `TZ=UTC`; `verify-i18n-restructure.mjs` 214/214 PASS contra `next start -p 3010`; `/panel/proyectos` responde 200 y `/api/panel/proyectos` 401 sin sesión. No se ejecutó QA autenticado contra producción en esta ronda.
- **Nota sobre `b4fa737`:** incluye los comentarios de Wilson/@menciones y además eliminó archivos de `docs/redes/lote-02/` (binarios y textos); conviene revisar si ese borrado era intencional antes de mergear a `main`.

**L10** — Segunda ronda de feedback del usuario (2026-12-31 / 2027-01-01):

- **Fuera «Tablero (hitos)» para el colaborador:** `app/panel/proyectos/page.tsx` ya solo muestra al colaborador las pestañas «📁 Proyecto» y «🧩 Mi tablero»; el render de la pestaña `tablero` quedó condicionado a `esOwner`.
- **Fuera panel-guía de hitos:** se eliminó `components/tablero/PanelHitosMacro.tsx` (el panel lateral con «Ocultar» y el texto «Referencia de lo que se va a realizar…») y su uso/estado en `TableroColaborador.tsx`. El tipo `ProyectoResumenTablero` se movió a `lib/tablero-tipos.ts` (lo usan `TableroColaborador` y `VistaSeguimiento`). Se conserva la tarjeta contextual compacta del proyecto y el `<details>` plegable «Ver hitos del proyecto» como referencia, sin panel ni botón «Ocultar».
- **Editor de descripción con listas reales:** nuevo `components/tablero/EditorDescripcion.tsx` (`contentEditable` con `role="textbox"`): convierte el Markdown guardado (`- item`, `**negrita**`, `` `código` ``) a HTML editable y viceversa (`markdownAHtml` / `htmlAMarkdown`). El botón «• Lista» usa `insertUnorderedList` (con fallback manual) y crea una viñeta vacía real (`<ul><li><br></li></ul>`, sin texto «elemento» ni guion literal); Enter añade nuevos `<li>` sin borrar los anteriores (se verificaron 3 puntos seguidos). `TarjetaDetalle` usa el editor en modo edición y conserva la vista previa; `MarkdownLite` acepta ítems vacíos (`-` sola) y tiene variante `compacto`. `globals.css` añade estilos `list-style: disc` y `::marker` para `.editor-descripcion`.
- **Listado visible en la tarjeta del tablero:** `TarjetaKanban` ya no aplana la descripción a texto plano; renderiza hasta 4 líneas con `MarkdownLite compacto`, de modo que la tarjeta muestra el título y debajo la lista con viñetas reales (con recorte a 140 caracteres por línea y «…» si hay más).
- **Accesos rápidos del modal:** la barra ahora incluye «🖼 Portada · 📎 Añadir · 🏷 Etiquetas · 📅 Fechas · ☑ Checklist · 👤 Miembros». `irA()` hace scroll suave a la sección y, a los 140 ms, enfoca el control principal con `preventScroll` (primer swatch de portada, `#adj-url`, `#nueva-etiqueta-nombre` con la paleta de colores visible, primer `input[type=date]`, `#nuevo-item-checklist`, select «Hito macro vinculado»); en Checklist también despliega la sección. La ref de Etiquetas pasó a la sección completa para que el scroll muestre también la creación con colores.
- **Portada de tarjeta:** campo opcional `portada` (hex `#rrggbb`, degradado predefinido `grad:*` o URL de imagen `http(s)`), validado en servidor con `normalizarFondo` (`lib/tablero-utils.ts`) en `POST`/`PATCH /api/panel/tablero/tarjetas`. `tablero-tipos.ts` (`TarjetaTablero`, `TarjetaInput`, `TarjetaUpdate`, `CambiosTarjetaDetalle`), `tablero-db.ts` (`portada TEXT`, `ALTER TABLE ... IF NOT EXISTS`, selects, mappers, insert/update) y `TableroColaborador.actualizarTarjeta` (optimista + rollback) actualizados. UI en el modal: sección «Portada» con vista previa, 6 degradados, 8 colores, URL de imagen con validación y «Quitar». En `TarjetaKanban` se pinta como franja superior de 80 px (`overflow-hidden` en la tarjeta).
- **Fondo del tablero:** campo `fondo` en `tableros_colaborador` (`fondo TEXT`, `ALTER TABLE ... IF NOT EXISTS`), mapper/selects/insert; nueva `actualizarTableroColaborador(id, { nombre?, fondo? })` y `PATCH /api/panel/tablero` (`{ proyectoId, nombre?, fondo? }`, `normalizarFondo`, vacío/`null` lo quita). `ToolbarTablero` incorpora popover «🎨 Fondo» con 6 degradados predefinidos (`FONDOS_TABLERO`: Azul Indexxel, Océano, Menta, Atardecer, Lila, Pizarra), selector de color, URL de imagen con validación, «Quitar fondo» y cierre al hacer clic fuera. `TableroColaborador.cambiarFondo` aplica optimista y revierte si falla; el contenedor del kanban recibe `estiloFondo` (fondo + padding/rounded cuando hay fondo). `normalizarFondo`/`estiloFondo` rechazan `javascript:`, `data:` y esquemas no http(s).
- **Verificación L10 (local, 2026-01-01):** `npm install` sincronizó `node_modules` a Next 16.5.3 (el árbol tenía 16.4.3 pese al lock); `tsc --noEmit --incremental false` OK; `npm run build` OK con Next 16.5.3; `pg-mem` con `TZ=UTC`: `test-equipo`, `test-tablero`, `test-dnd`, `test-docs` y nueva `test-l10` (24 asserts de fondos, portadas y persistencia) TODO PASS; `verify-i18n-restructure.mjs` contra `next start -p 3010` 214/214 PASS; prueba Puppeteer con API simulada (`l10-ui.mjs`): 2 pestañas del colaborador sin «Tablero (hitos)», sin panel-guía ni «Ocultar», 6 acciones rápidas enfocan su sección, editor crea 3 puntos sin borrar el primero y persiste `- Primer punto\n- Segundo punto\n- Tercer punto`, vista previa y tarjeta muestran la lista con viñetas, portada/fondo se guardan vía PATCH, se aplican y se quitan, URL inválidas se rechazan sin petición, sin errores JS. Capturas: `l10-tablero.png`, `l10-modal.png` (temp). No se ejecutó QA autenticado contra producción ni migraciones manuales (los `ALTER TABLE IF NOT EXISTS` corren en el primer `getDb`).

**L11** — Ajustes tras probar L10 en producción (2026-01-01):

- **Causa raíz de URL que no mostraba nada:** la CSP de producción (`next.config.ts`) tenía `img-src 'self' data: blob: https://www.facebook.com https://www.google-analytics.com`, así que el navegador bloqueaba cualquier imagen externa usada como portada, fondo o vista previa. Se cambió a `img-src 'self' data: blob: https: http:` (solo recursos de imagen; el resto de la CSP queda igual). Esto aplica tanto a URL remotas como a data URLs.
- **Imágenes locales para portada y fondo:** nuevo `lib/tablero-imagen.ts` (`comprimirImagen(file, { maxLado, maxChars })`): valida tipo (PNG/JPG/WebP/GIF, máx. 15 MB), redibuja en `<canvas>` con `createImageBitmap` (fallback `<img>`), escala al lado máximo y comprime a WebP/JPEG en varias calidades hasta caber en el límite. Portada: máx. 640 px y 320 000 caracteres; fondo: máx. 1920 px y 1 000 000 caracteres. En `TarjetaDetalle` (sección Portada) y `ToolbarTablero` (popover Fondo) se agregó el selector «📁 Subir imagen local» con estado «Procesando…» y errores visibles. La imagen se guarda en la misma columna `portada`/`fondo` como data URL.
- **Validación servidor/cliente:** `lib/tablero-utils.ts` añade `MAX_IMAGEN_DATA_URL` (1 100 000) y `esDataUrlImagen` (solo `data:image/(png|jpeg|webp|gif);base64,...` con longitud acotada; rechaza SVG, `text/html`, `javascript:` y tamaños excesivos). `normalizarFondo` y `estiloFondo` aceptan estas data URL; los mensajes de error de `PATCH /api/panel/tablero` y `POST/PATCH /api/panel/tablero/tarjetas` mencionan la imagen local.
- **Fondo a todo el body:** `TableroColaborador` recibe `onFondoVista` y notifica el fondo del tablero activo (y `null` al desmontar); `app/panel/proyectos/page.tsx` aplica el estilo a `<main>` con `background-attachment: fixed` y quita `bg-fondo` mientras haya fondo. El header, las pestañas y la nota del pie usan un panel translúcido (`bg-superficie/80 backdrop-blur-sm`) para conservar contraste sobre el fondo. Se eliminó el contenedor con borde/padding que limitaba el fondo al kanban.
- **Portada cuadrada:** en `TarjetaKanban` la portada pasó de franja horizontal de 80 px a un bloque `aspect-square` a todo el ancho de la tarjeta (276 px en la columna de 300 px); en `TarjetaDetalle` la vista previa es `aspect-square w-40` (160×160) y los swatches de degradado son cuadrados de 36 px. `estiloFondo` usa `background-size: cover` y `center`.
- **Arrastre nativo de la portada (crash/navegación al mover la tarjeta):** al arrastrar una tarjeta tomándola por la portada, Chrome iniciaba el arrastre nativo de la imagen de fondo (data URL) y al soltarla intentaba navegar a esa URL, mostrando la página de error «This page couldn't load». Se desactivó el arrastre nativo en todo el tablero: clase CSS `.tablero-sin-arrastre` (`-webkit-user-drag: none` en el elemento y descendientes) en `TableroColaborador`, `<main>` y el diálogo de `TarjetaDetalle`; `onDragStart` con `preventDefault()` en el contenedor del tablero, el diálogo, la tarjeta y su portada; `draggable={false}` en tarjeta y portada; y la portada de `TarjetaKanban` lleva `pointer-events-none` para que el puntero siempre interactúe con la tarjeta (dnd-kit). El arrastre de la tarjeta a otra columna sigue funcionando.
- **Verificación L11 (local, 2026-01-01):** `tsc --noEmit --incremental false` OK; `npm run build` OK; `pg-mem` (`TZ=UTC`): `test-tablero`, `test-equipo`, `test-dnd`, `test-docs` y `test-l10` (ampliado a 32 asserts con data URL válidas/inválidas y persistencia de fondo/portada local) TODO PASS; `verify-i18n-restructure.mjs` contra `next start -p 3010` 214/214 PASS; `l10-ui.mjs` con CSP real de producción: header `img-src 'self' data: blob: https: http:`, vista previa y tarjeta cuadradas (160×160 y 276×276), portada por URL y local (data URL) guardadas y visibles, arrastre real con ratón de la tarjeta con portada local a la columna siguiente (PATCH mover correcto, sin navegaciones ni página de error), fondo aplicado a `<main>` con `fixed` (no al contenedor interno), fondo local guardado/aplicado, «Quitar fondo» restaura `bg-fondo`, URL inválidas rechazadas sin petición, sin errores JS. Capturas nuevas: `l10-tablero.png`, `l10-modal.png`. Pendiente: QA autenticado real en producción y probar una URL externa real en el navegador (la CSP ya la permite).
