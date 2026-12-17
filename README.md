# HREF Digital Solutions v2 (`href-v2`)

Nueva versión del sitio institucional y comercial de **HREF Digital Solutions**, construida con **Next.js 16 (App Router) + React 19 + Tailwind CSS 4**.

## Qué incluye esta versión

- **Nueva estética** orientada a producto tecnológico (sin Agendox).
- **Producto estrella — HREF POS**: presentación interactiva (Mostrador Windows `< 50ms` offline, Panel Móvil del Dueño y Facturación ARCA), con precio editable sin tocar código (**USD 200 pago único + USD 40/mes** de mantenimiento).
- **Productos independientes e interconectables**: incluye **Gestor de Stock** y **Ecommerce** (pago inicial de setup + **USD 25/mes** cada uno), contratables por separado, juntos o en distintos momentos con sincronización nativa sin reconfigurar nada. Se pueden gestionar y sumar más desde el panel admin.
- **Ofertas sin modificar código fuente**: creación, edición, activación/pausa y barra superior de anuncios desde el panel admin.
- **Códigos de referidos**: generador de códigos propios (personalizados o aleatorios) con descuento porcentual o monto fijo en USD, límite de usos opcional y contador de usos.
- **Carrito sin pasarela de pagos**: valida referidos, aplica ofertas activas y genera un **mail en modo borrador (sin destinatario aún)** solicitando el envío de los datos de pago. Queda visible tanto para el cliente como en el panel admin.
- **Login oculto de administración**:
  - Ruta oculta: `/acceso-interno` (excluida de buscadores vía `robots.ts` y metadata `noindex`).
  - Atajos secretos desde la web pública: **5 clicks seguidos en el logo de HREF en el footer** o **`Ctrl + Shift + A`**.

## Cómo correrlo

```bash
cd "HREF home/href-v2"
npm install
npm run dev
```

Abre en `http://localhost:3000`.

## Acceso al panel admin oculto

Copiá `.env.example` a `.env.local` para personalizar tus credenciales. En desarrollo, si no creás `.env.local`, usa por defecto:

- **URL oculta**: `http://localhost:3000/acceso-interno`
- **Email**: `admin@href.com.ar`
- **Password**: `href-admin-2026`

> Los datos (ofertas, códigos de referidos, precios, productos y solicitudes/mails generados) se persisten localmente en `data/store.json`.
