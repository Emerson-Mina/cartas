# Selupin Cartas: estado y pendientes

Última actualización: 2026-11-27

## La idea

Selupin es una plataforma de **cartas digitales para negocios de comida** (restaurantes, comidas rápidas, pizzerías…):

1. El negocio ve los **planes** en la landing y se registra.
2. Entra con **login** a su **panel** y carga todo: platos, fotos, precios, horario, ubicación, WhatsApp y redes.
3. Cada negocio tiene **su propia página pública**: `/c/{slug}`, por ejemplo `/c/el-punto-de-cecy`.
4. El cliente ve la carta, arma su pedido y lo envía por **WhatsApp** al negocio.
5. El **superadmin** (Frank Mina, CEO) ve todos los usuarios y todas las cartas.

---

## Lo que ya está hecho

### Tecnología

- **Next.js 16.4.6** (App Router, Turbopack), **React 19**, **TypeScript**. CSS propio en `app/globals.css`, sin Tailwind.
- **Supabase** (`@supabase/ssr`) para login, base de datos y fotos.
- **Iconos:** `lucide-react` 1.72.0. No se usan emojis en la interfaz.
- Fuente Lato. Colores de marca: negro `#08090d` y azul `#0141FC`.
- `tsc` y ESLint pasan sin errores.

### Supabase

Proyecto `mqzjtlbssewhnfkgsvqp` (conectado por MCP como `supabase-cartas`).

`.env.local` tiene solo claves públicas: `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. **Nunca** la `service_role` ni la `sb_secret_`.

Migraciones aplicadas (en `supabase/migrations/`):

| Archivo | Qué hace |
|---|---|
| `20261126000000_cartas_inicial.sql` | Tablas `negocios`, `categorias`, `platos`, `combos`; RLS; bucket de fotos `cartas`; al registrarse se crea el negocio |
| `20261126010000_roles_y_redes.sql` | Tabla `perfiles` con roles; reglas para admin; redes sociales en `negocios`; protección de plan y dueño |
| `20261127000000_categorias_icono.sql` | La columna `emoji` de `categorias` pasa a `icono` (clave de icono, no emoji) |

#### Tablas

- **`perfiles`**: un registro por usuario. `rol` es `superadmin`, `admin` o `dueno`; además `correo`, `nombre` y `activo`.
- **`negocios`**: dueño (`owner`), `slug` único, nombre, tipo, logo, portada, textos, WhatsApp, teléfono, dirección, ciudad, mapa, horario, domicilio, pagos, **redes** (`instagram`, `facebook`, `tiktok`, `web`), `plan` y `publicado`.
- **`categorias`**: nombre, `icono`, descripción, rol en el combo y orden.
- **`platos`**: nombre, descripción, precio, foto, etiqueta, activo, destacado y orden.
- **`combos`**: uno por negocio. Se crea solo al crear el negocio.

#### Roles y permisos (RLS)

| Rol | Qué puede hacer |
|---|---|
| `superadmin` | Todo. Ve y edita todos los negocios, crea negocios, cambia plan y dueño, y cambia roles con `cambiar_rol()` |
| `admin` | Igual que el superadmin, pero **no** cambia roles |
| `dueno` | Solo ve y edita su negocio: carta, precios, ubicación, teléfono y redes. No puede cambiar su plan ni su dueño |
| Público | Solo lee negocios con `publicado = true` |

- **Fotos:** bucket público `cartas`, con una carpeta por negocio (`{negocio_id}/archivo.webp`), máximo 2 MB, en webp, png o jpeg. Solo el dueño o un admin suben, cambian o borran.
- **Registro:** al registrarse se crea el perfil (rol `dueno`) y su negocio. Las cuentas internas con `app_meta_data.sin_negocio = true` no crean negocio.
- **Asesor de seguridad:** marca como aviso que `es_dueno`, `es_visible`, `es_admin` y `slug_disponible` se pueden llamar por la API. Es intencional, porque las usan las reglas y el registro, y solo devuelven sí o no.

#### Usuarios creados

| Nombre | Correo | Rol |
|---|---|---|
| Frank Mina | emersonminamina2001@gmail.com | superadmin |

La contraseña no se guarda en el repositorio.

#### Cartas cargadas (de las fotos del menú impreso)

Están en `supabase/seeds/cecy.sql`, a nombre del superadmin, **sin publicar** y con **precio 0**.

| Negocio | Enlace | Categorías | Platos |
|---|---|---|---|
| El Punto De Cecy | `/c/el-punto-de-cecy` | Hamburguesas, Perros calientes, Salchipapas, Mazorcadas, Patacona | 15 |
| El Rinconcito Cecy | `/c/el-rinconcito-cecy` | Platos fuertes, Caldos, Bebidas | 23 |

"Medio" y "Completo" se cargaron como platos separados, para que cada uno tenga su precio: Lomo de cerdo, Salvajada y Costilla BBQ.

### Rutas

| Ruta | Qué hace | Acceso |
|---|---|---|
| `/` | Landing con planes; enlace **Iniciar sesión** arriba | Público |
| `/registro`, `/ingresar` | Login con Supabase (correo y contraseña) | Público |
| `/admin` | **Superadmin y admin:** tabla de todos los negocios (dueño, plan, platos, estado, enlace "Ver carta") y de todos los usuarios (rol, negocios) | Solo admin |
| `/panel` | Panel del negocio. Si eres admin, te manda a `/admin` | Con sesión |
| `/c/[slug]` | Carta del negocio leída de Supabase. Si es un borrador, la ven solo el dueño y los admin, con un aviso amarillo; el resto recibe 404 | Público o dueño |
| `/carta` | Carta de ejemplo (demo, guardada en el navegador) | Público |

### Archivos clave

- `lib/supabase/server.ts`: cliente de Supabase para el servidor.
- `proxy.ts`: renueva la sesión y protege `/panel` y `/admin`.
- `lib/cartas-db.ts`: lee una carta de Supabase y la pasa al formato `Carta`.
- `lib/iconos.tsx`: lista de iconos de categoría (`hamburguesa`, `perro`, `papas`, `mazorca`, `platano`, `sopa`, `bebida`…) e `IconoCategoria`.
- `components/panel/SelectorIcono.tsx`: botón del panel para elegir el icono de la categoría.
- `components/carta/CartaApp.tsx`: la carta pública. Recibe `carta` (de Supabase) o usa la del navegador.
- `app/admin/page.tsx`: vista del superadmin.

### Arreglos de esta sesión

- **Faltaba la clave pública** de Supabase en `.env.local`, y la app fallaba con "Your project's URL and Key are required".
- **Partes de la página se veían vacías.** En desarrollo, React ejecuta dos veces el efecto de animación (`components/Efectos.tsx`), y los platos quedaban ocultos.
- **Emojis cambiados por iconos** en la carta, el panel, la landing y el celular de la portada.

---

## Lo que falta

### 1. Panel conectado a Supabase ⚠️ (lo más importante)

Hoy `/panel` **sigue guardando en el navegador** (`localStorage`), así que lo que edita un dueño no llega a la base de datos ni a `/c/{slug}`. Hay que:

- [ ] Cargar el negocio, las categorías, los platos y el combo desde Supabase en `/panel`.
- [ ] Guardar cada cambio en Supabase. `Panel.tsx` ya separa `setNeg`, `setCat`, `setItem` y `setCats`.
- [ ] Subir las fotos al bucket `cartas` (ya se reducen a WebP con `lib/fotos.ts`).
- [ ] Agregar al panel los campos de **redes sociales** (`instagram`, `facebook`, `tiktok`, `web`) y mostrarlos en la carta.
- [ ] Botón **Publicar / Despublicar**.
- [ ] Que el QR y el enlace apunten a `/c/{slug}`.
- [ ] Un dueño con varios negocios: elegir cuál editar. Hoy `/panel` busca uno solo.

### 2. Más herramientas para el superadmin en `/admin`

- [ ] Abrir y editar la carta de cualquier negocio desde `/admin`.
- [ ] Crear un negocio nuevo y asignarle dueño.
- [ ] Pasar un negocio a otro dueño (por ejemplo, cuando Cecy tenga su cuenta).
- [ ] Cambiar el rol de un usuario. La función `cambiar_rol()` ya existe en la base.
- [ ] Cambiar el plan y activar o desactivar usuarios.

### 3. Datos de Cecy

- [ ] **Precios** de todos los platos (hoy en $0).
- [ ] Confirmar si es **un solo negocio o dos** (El Punto y El Rinconcito). Si es uno, unir las cartas.
- [ ] Confirmar si la salchipapa "Tradicional" y la "Clásica" son platos distintos (hoy están como dos).
- [ ] WhatsApp, dirección, horario, logo, fotos y redes de cada negocio.
- [ ] Crear la cuenta de Cecy y pasarle sus negocios.
- [ ] Publicar las cartas.

### 4. Detalles de la carta pública

- [ ] Sin horario cargado, muestra "Abierto de 12:00 a. m. a 12:00 a. m.". Ocultarlo si no hay horario.
- [ ] El pedido (carrito) se comparte entre cartas porque usa la misma clave del navegador. Separarlo por negocio.
- [ ] Sin portada propia, usa la foto de ejemplo. Poner un fondo neutro.
- [ ] Imagen para compartir (Open Graph) propia de cada negocio.

### 5. Seguridad

- [ ] Cambiar la contraseña del superadmin desde la app (se compartió en el chat).
- [ ] Revisar los asesores de Supabase (`get_advisors`) después de cada migración.

### 6. Después (cuando haya clientes)

- [ ] Hacer cumplir los límites de cada plan (por ejemplo, 30 platos en Básico).
- [ ] Cobro de planes (Wompi, Mercado Pago o similar) y prueba de 14 días.
- [ ] Publicar en un hosting (Vercel) con dominio, por ejemplo `selupin.co`.
- [ ] Varias sedes (plan Negocio) y QR por mesa.
- [ ] Estadísticas de visitas.

### 7. Datos de relleno que hay que cambiar

- El WhatsApp de ventas de Selupin (`WHATSAPP_VENTAS`) y los datos de la carta de ejemplo en `lib/datos.ts`.
- Los precios de los planes son una propuesta.
- Las fotos de ejemplo son de Openverse (Creative Commons; créditos en `lib/creditos-fotos.json`).

---

## Cómo correr el proyecto

```bash
cd "/home/sys_tic/Documentos/Proyectos Emerson Mina/cartas"
npm install
npm run dev -- -p 3000     # http://localhost:3000  (el 3001 lo usa Reservas Sintetica)
```

Entrar como superadmin en `/ingresar`. Te lleva a `/admin`.
