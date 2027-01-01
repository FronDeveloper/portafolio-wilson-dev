# Cierre L9 — Arrastre sin bloqueo + tablero a pantalla completa

Parches sobre la rama `feat/tablero-colaborador`. Verificados con `tsc --noEmit`,
`npm run build`, medidas DOM y arrastre simulado.

## Archivos incluidos en este zip (reemplazar en la raíz del proyecto)

| Archivo | Cambio |
|---|---|
| `app/panel/proyectos/page.tsx` | **Fix del bloqueo al arrastrar**: el fondo del tablero deja de usar `background-attachment: fixed` sobre `<main>` (repintado completo por frame → crash del renderizador) y pasa a una capa `fixed inset-0` independiente con `pointer-events-none`. **Layout compacto**: en vistas de tablero el contenedor usa `py-3/4` en vez de `py-8/10`, header y pestañas con `mb-3`; solo en «Mi tablero» el contenedor es columna flex de `100dvh` para que el tablero llene el viewport; la nota al pie se compacta. |
| `components/tablero/TableroColaborador.tsx` | Barra compacta en una línea: proyecto, cliente, estado, entrega y contadores; la descripción y los hitos macro quedan en «ℹ️ Info del proyecto» plegable (popover). El tablero (`flex-1 min-h-0`) llena el alto restante. Barra y pie de atajos reciben píldora de superficie cuando hay fondo para mantener el contraste. |
| `components/tablero/TableroKanban.tsx` | La zona de columnas llena la altura (`h-full`, `items-stretch`). |
| `components/tablero/ColumnaKanban.tsx` | La lista de tarjetas hace scroll interno: `max-h-[60dvh]` en móvil y sin tope en desktop (la altura la pone el contenedor). |
| `app/error.tsx` | Nuevo. Error boundary de rutas con pantalla recuperable en español (Reintentar / Volver). |
| `app/global-error.tsx` | Nuevo. Última red de seguridad si falla el layout raíz. |
| `odd/tasks/tablero-colaborador.md` | Estado real actualizado (entrada L9). |

## Resultado verificado

- Desktop 1440×900: `scrollHeight` de la página = 900 (sin scroll); el tablero
  ocupa desde ~248 px hasta el borde inferior; las columnas hacen scroll interno.
- Móvil 390×844: scroll natural de página, columnas con tope de 60dvh y scroll
  interno, tablero desplazable en horizontal.
- Arrastre simulado con mouse entre columnas: overlay activo, columna destino
  destacada, previsualización del movimiento y la página sigue viva al soltar.

## Nota sobre el bug original

El error «This page couldn't load» aparecía al mover tarjetas con portada sobre
el fondo fotográfico del tablero. Las defensas anteriores contra el arrastre
nativo del navegador se conservan, pero la causa de fondo era el repintado del
fondo con `background-attachment: fixed` durante el arrastre; con la capa fija
independiente ese camino queda eliminado. Si el error vuelve a aparecer en
algún equipo, los nuevos `error.tsx`/`global-error.tsx` mostrarán una pantalla
recuperable en lugar de la página de error del navegador, y el reporte incluirá
el mensaje en consola para diagnosticar.
