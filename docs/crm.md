# CRM comercial de Indexxel (`/panel/crm`)

Fase 1 operativa: dashboard, leads, pipeline, interacciones, seguimientos y origen de campañas.
Acceso privado con la **misma contraseña** de `/panel` (`PANEL_PASSWORD`).

## Datos

- Persistencia en **PostgreSQL remoto** mediante `DATABASE_URL` (Neon/Supabase).
- **Nunca** conecta a una PostgreSQL local.
- Si no hay `DATABASE_URL`, el panel muestra un aviso y los formularios de la web siguen enviando correo: no se rompe nada.
- Tablas nuevas, creadas automáticamente con `CREATE TABLE IF NOT EXISTS`:
  `crm_leads`, `crm_interacciones`, `crm_tareas`, `crm_oportunidades`, `crm_consentimientos`.
- Las tablas antiguas (`leads`, propuestas en localStorage, proyectos/hitos) **no se modifican**.

## Captura de leads

Los formularios `/cotizar`, `/contact` y el chat guardan una copia en el CRM además del correo:
nombre, contacto, WhatsApp, servicio, presupuesto, necesidad y UTM (source/medium/campaign/content, página y referrer).
En `/contact` se añaden dos campos opcionales de clasificación: **tipo de proyecto**
(se mapea al servicio del CRM) y **etapa del proyecto** (campo `etapa_proyecto`).
También se pueden añadir, de forma opcional, WhatsApp, teléfono, empresa, cargo, país,
ciudad y tipo de negocio. El campo `utm_content` se guarda como **anuncio**.
Se conserva el **origen original** aunque el contacto vuelva por otro canal.

## Módulos

- **Dashboard**: leads hoy y en 7 días, sin respuesta, propuestas pendientes, valor estimado,
  conversión lead→cliente, embudo, tareas pendientes para hoy, servicios y canales.
- **Leads**: alta con campos opcionales (no se exige presupuesto ni fecha para una consulta inicial),
  búsqueda, filtro por estado y por archivados (`activos`, `activos y archivados`, `solo archivados`),
  vista previa del mensaje/interés y ficha completa.
- **Ficha**: "¿Qué debes hacer con este contacto?", mensaje e idea del proyecto, estado comercial
  (10 estados), prioridad independiente, diagnóstico comercial, historial manual de interacciones,
  seguimientos, oportunidades, consentimiento, enlace a WhatsApp Business y acciones CRUD:
  - **Editar datos**: identificación, contacto, empresa, campaña, mensaje e idea.
  - **Archivar / restaurar**: los archivados salen del dashboard, pipeline, seguimientos y lista activa,
    pero se conservan y pueden consultarse desde el filtro «Solo archivados».
  - **Eliminar**: borrado definitivo con doble confirmación (en cascada con interacciones,
    seguimientos, oportunidades y consentimientos).
- **Pipeline**: columnas por estado; el estado se cambia desde la ficha o el tablero.
- **Seguimientos**: vencidas / hoy / próximas; se pueden marcar como hechas.
- **Origen y campañas**: canal, campaña, anuncio, UTM y landing.

## WhatsApp y privacidad

- El historial es **manual**: no se sincroniza con la API de WhatsApp. Cada ficha abre la
  conversación con un enlace `wa.me`; las interacciones se registran a mano.
- Consentimiento (Ley 1581 de 2012): se guarda autorización, finalidad y fecha. El permiso
  comercial **no** es obligatorio para enviar una consulta.

## No incluido en esta fase (Fase 2 / 3)

- Cotizaciones con PDF, archivos adjuntos y plantillas de mensajes.
- Informes avanzados y exportación CSV.
- Detección de duplicados, usuarios/permisos y registro de auditoría completo.
- Integración real con WhatsApp Business Platform, notificaciones automáticas y asignación automática.
