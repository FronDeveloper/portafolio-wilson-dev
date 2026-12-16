# Testimonios de clientes

Flujo para pedir, aprobar y publicar un testimonio real en el portafolio.

## Reglas

- Solo **clientes reales**. Las demos del portafolio no se usan para pedir testimonios.
- Nada se publica automáticamente: el formulario solo envía un correo.
- Se publica únicamente con el permiso marcado por el cliente (checkbox del formulario).
- La marca pública es **Indexxel**; no se inventan clientes, cargos ni métricas.

## Enlace para el cliente

```
https://indexxel.com/testimonios?proyecto=faebo
```

El parámetro `proyecto` hace que el formulario muestre el contexto del proyecto
("Estás dejando un testimonio sobre Fundación FAEBO") y que el correo llegue
con el proyecto identificado y un bloque listo para publicar.

Proyectos habilitados en `lib/testimonios.ts` → `PROYECTOS_CON_TESTIMONIOS`.
Para habilitar otro, agrega su id y el nombre/URL del proyecto.

## Mensaje listo para enviar (WhatsApp o correo)

> Hola, [nombre]. Soy Wilson, de Indexxel, y desarrollé el sitio de Fundación FAEBO.
>
> Ya el sitio está publicado y funcionando en https://fundacionfaebo.com. Si te
> parece bien, me ayudaría mucho que dejaras un testimonio corto sobre cómo fue
> trabajar juntos. Es un formulario de 2 minutos:
>
> https://indexxel.com/testimonios?proyecto=faebo
>
> Puedes contar qué necesitaba la fundación, cómo fue el proceso y qué cambió
> con el sitio. El texto no se publica solo: primero lo reviso y solo lo publico
> con tu autorización y con el nombre que decidas usar.
>
> Gracias por la confianza.

Versión corta:

> Hola, [nombre]. El sitio de FAEBO ya está publicado en
> https://fundacionfaebo.com. ¿Me ayudarías con un testimonio corto sobre cómo
> fue trabajar juntos? Toma 2 minutos y solo se publica con tu autorización:
> https://indexxel.com/testimonios?proyecto=faebo

## Cuando llegue el testimonio

1. Revisar el correo **"⭐ Nuevo testimonio para revisar"** (llega a
   `NOTIFY_EMAIL`, por defecto `wilson.arroyo12@gmail.com`).
2. Confirmar que el cliente marcó la autorización y que el texto es verídico.
   Si hay dudas, responder al cliente antes de publicar.
3. Copiar el bloque **"📌 Bloque listo para publicar"** del correo.
4. Pegarlo al final del arreglo `TESTIMONIOS` en `lib/testimonios.ts`:

   ```ts
   export const TESTIMONIOS: Testimonio[] = [
     {
       nombre: "Nombre autorizado",
       cargo: "Cargo — Empresa",
       texto: "Texto revisado del testimonio.",
       proyecto: "faebo",
       fecha: "2026-12-15",
     },
   ];
   ```

5. Verificar que el texto no tenga datos sensibles ni promesas que no se cumplieron.
6. `npm run build` y revisar `/` y `/projects/faebo`.
7. Commit y push:

   ```bash
   git add lib/testimonios.ts
   git commit -m "Publica testimonio de <cliente>"
   git push
   ```

8. Avisarle al cliente que su testimonio ya está publicado y agradecer.

## Dónde se muestra

- `components/Testimonios.jsx` renderiza las tarjetas aprobadas.
- Home (`app/page.jsx`): la nota "¿Buscas referencias directas?" desaparece
  automáticamente cuando hay al menos un testimonio y aparece la sección.
- Página del proyecto (`app/projects/faebo/page.jsx`): muestra los testimonios
  de ese proyecto (`proyecto: "faebo"`).
- El formulario está en `/testimonios` y su API en `app/api/testimonios/route.ts`.
- La página del formulario tiene `robots: noindex` (no compite en buscadores).

## Pendiente técnico

- El envío usa Resend con `onboarding@resend.dev` hasta configurar el dominio
  `indexxel.com` en Resend (registros DNS en Hostinger).
