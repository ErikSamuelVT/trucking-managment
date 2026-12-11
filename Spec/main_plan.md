# Plan General de Arquitectura — TruckingControl

- **Proyecto:** Trucking Managment
- **Documento:** Plan General de Arquitectura (fase Planificar)
- **Versión:** 4.0
- **Estado:** Aprobado
- **Basado en:** `Spec/main_spec.md`
- **Stack:** Next.js 16.4.6 (App Router), TypeScript, Tailwind CSS, Supabase (PostgreSQL + Realtime)
- **Cambio principal v4.0:** autenticación propia sin correo electrónico, con tabla nativa `cuentas` y contraseñas hasheadas.

---

## 1. Decisiones finales

| Tema | Decisión |
| :--- | :--- |
| Framework | Next.js 16.4.6 App Router + TypeScript |
| Seguridad de dependencias | Next.js fijado en 16.4.6 (parche del aviso de seguridad) y `experimental.agentUpgrade = "security"` en `next.config.ts` |
| Estilos y UI | Tailwind CSS + componentes propios (sin shadcn) |
| Tema visual | Claro/oscuro con clase `.dark` en `<html>`, variante `dark:` de Tailwind, preferencia del sistema y persistencia en `localStorage` (`tc:theme`) sin cambios en Supabase |
| Estado | Carga inicial en Server Components + hook propio de Realtime + `useState` |
| Formularios | React Hook Form + Zod |
| Persistencia | Supabase PostgreSQL + Realtime |
| Autenticación | Propia, **sin correo electrónico**: usuario + contraseña contra la tabla nativa `cuentas` |
| Correos / Resend | Descartados por decisión del cliente en esta etapa; sin envíos, verificación por correo ni recuperación por correo |
| Hash de contraseña | `bcrypt` (`bcryptjs`, costo 10–12) ejecutado en Server Actions; alternativa equivalente con `pgcrypto` |
| Sesión | JWT propio firmado con `SUPABASE_JWT_SECRET`, guardado en cookie `httpOnly`; Supabase lo acepta como rol `authenticated` |
| Autorización de datos | RLS con rol `authenticated`; `cuentas` es de acceso exclusivo del servidor |
| Claves primarias | UUID (`gen_random_uuid()`) |
| Borrado de catálogos | Operadores, unidades y destinos: físico (`DELETE`). La bitácora conserva snapshots de texto del operador, la unidad y el destino, y no depende de su existencia |
| Número de tiros | Obligatorio si el destino contiene la palabra "refrigerado" |
| Nóminas | Cálculo al momento, sin persistencia |
| Estadísticas | Cálculo dinámico por RPC, sin tabla de snapshot; caché local de 5 minutos |
| KPIs de catálogos | Unidades, operadores y destinos registrados (sin estatus) |
| Roles | Sin roles ni privilegios (datos compartidos por todos los usuarios autenticados) |

> **Nota:** la especificación menciona "6 secciones", pero enumera 7 módulos contando Autenticación. Este plan cubre los 7 módulos.

---

## 2. Arquitectura y patrón por módulo

Cada módulo sigue el mismo flujo:

```txt
página (Server Component: carga inicial)
  → hook useRealtimeCollection (estado local + suscripción)
    → componentes de UI propios
      → Server Action (mutación)
        → Zod (validación en servidor)
          → PostgreSQL (CHECK + trigger + RLS como última defensa)
```

La UI solo usa el cliente Supabase para Realtime; las mutaciones pasan por Server Actions. Las reglas de negocio se validan dos veces: Zod en el servidor y restricciones/triggers en la base de datos.

**Frontera de autenticación:**

```txt
Formulario (cliente)
  → Server Action (módulo auth)
    → normalización + Zod
      → bcrypt / consulta a `cuentas` con cliente admin (solo servidor)
        → cookie de sesión httpOnly (JWT firmado)
          → middleware valida JWT en cada navegación
            → RLS de Supabase recibe el JWT como rol `authenticated`
```

Ninguna consulta a `cuentas` se hace desde el navegador y el hash nunca sale del servidor. No existe flujo de correo electrónico en ningún punto.

---

## 3. Estructura de carpetas y módulos

```txt
trucking-managment/
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx                  # root layout, fuentes y providers
│  │  ├─ globals.css
│  │  ├─ page.tsx                    # redirección según sesión
│  │  ├─ (auth)/
│  │  │  ├─ layout.tsx               # layout centrado, sin shell
│  │  │  ├─ login/page.tsx
│  │  │  ├─ registro/page.tsx
│  │  │  └─ recuperar/page.tsx       # solicitud + nueva contraseña en dos pasos
│  │  ├─ (dashboard)/
│  │  │  ├─ layout.tsx               # guard de sesión + shell responsive
│  │  │  ├─ operadores/page.tsx
│  │  │  ├─ unidades/page.tsx
│  │  │  ├─ destinos/page.tsx
│  │  │  ├─ bitacora/page.tsx
│  │  │  ├─ nominas/page.tsx
│  │  │  └─ estadisticas/page.tsx
│  │  └─ api/
│  │     └─ sesion/token/route.ts    # token de Realtime para el cliente
│  ├─ modules/
│  │  ├─ auth/
│  │  │  ├─ components/              # login-form, registro-form, recuperar-form
│  │  │  ├─ schemas/                 # cuenta.schema.ts
│  │  │  ├─ lib/
│  │  │  │  ├─ hash.ts               # bcrypt hash / compare
│  │  │  │  └─ session.ts            # firmar/verificar JWT, cookies
│  │  │  └─ actions/
│  │  │     ├─ cuenta.actions.ts     # registro
│  │  │     ├─ sesion.actions.ts     # login / logout
│  │  │     └─ recuperar.actions.ts  # verificar usuario y restablecer
│  │  ├─ operadores/
│  │  │  ├─ components/              # operador-form, operadores-table, delete-dialog
│  │  │  ├─ hooks/use-operadores.ts
│  │  │  ├─ actions/operador.actions.ts
│  │  │  ├─ schemas/operador.schema.ts
│  │  │  ├─ services/operador.service.ts
│  │  │  └─ types.ts
│  │  ├─ unidades/                   # misma anatomía
│  │  ├─ destinos/                   # misma anatomía
│  │  ├─ bitacora/                   # misma anatomía + lógica de número de tiros
│  │  ├─ nominas/
│  │  │  ├─ components/, actions/, schemas/, services/, hooks/
│  │  │  └─ lib/{generar-nomina.ts, plantilla.ts}
│  │  └─ estadisticas/
│  │     ├─ components/, actions/, hooks/, lib/, services/
│  │     └─ types.ts
│  ├─ components/
│  │  ├─ ui/                         # Button, Input, Select, Textarea, Dialog, Table,
│  │  │                              # Card, Badge, Toast, Pagination, Skeleton
│  │  ├─ theme/                      # script de arranque, ThemeToggle y ThemeSync
│  │  ├─ layout/                     # Sidebar, Topbar, MobileNav
│  │  └─ shared/                     # ConfirmDialog, DataTable, EmptyState
│  ├─ hooks/
│  │  └─ use-realtime-collection.ts  # hook genérico de suscripción
│  ├─ lib/
│  │  ├─ supabase/                   # client.ts, server.ts, admin.ts, middleware.ts
│  │  ├─ validations/                # texto, placas, NIV, fechas
│  │  ├─ formatters/                 # fechas es-MX, porcentajes
│  │  └─ utils/cn.ts
│  ├─ types/database.types.ts        # generado con Supabase CLI
│  └─ middleware.ts                  # validación de JWT y protección de rutas
├─ supabase/
│  ├─ config.toml
│  ├─ migrations/
│  └─ seed.sql                       # marcas y datos de prueba
├─ tests/
│  ├─ unit/
│  └─ e2e/                           # Playwright sobre escenarios Gherkin
├─ .env.local.example
└─ package.json
```

**Navegación responsive:** barra superior modular con pestañas de los módulos en desktop y menú hamburguesa a pantalla completa en móvil. Las pestañas de módulos aún no implementados se muestran deshabilitadas con "Próximamente". Las tablas conservan su estructura con desplazamiento horizontal en pantallas pequeñas, un alto mínimo estable y las acciones de editar y eliminar.

---

## 4. Esquema de relaciones en Supabase

### 4.1 Orden de creación (migraciones)

| Migración | Contenido | Depende de |
| :--- | :--- | :--- |
| `0001_extensions.sql` | `pgcrypto`, `unaccent` | — |
| `0002_cuentas.sql` | tabla nativa `cuentas` (sin `auth.users`) | — |
| `0003_operadores.sql` | catálogo de operadores (la `0012` retira `activo`) | — |
| `0004_unidades.sql` | catálogo con borrado físico y único global por placas | — |
| `0005_destinos.sql` | catálogo con borrado físico, único global y `requiere_tiros` generado | — |
| `0006_bitacora_viajes.sql` | tabla con snapshots, índices y CHECK condicional de tiros | 0003–0005 |
| `0009_functions.sql` | normalización y validaciones | 0006 |
| `0010_rls_policies.sql` | políticas de acceso | todas |
| `0011_realtime.sql` | publicación de las tablas operativas | todas |
| `0012_operadores_delete_real.sql` | elimina `activo` de operadores y habilita el `DELETE` real | 0003 |
| `0013_unidades_realtime.sql` | publica `unidades` en Realtime tras crear la tabla | 0004, 0011 |
| `0014_destinos_realtime.sql` | publica `destinos` en Realtime tras crear la tabla | 0005, 0011 |
| `0015_bitacora_realtime.sql` | publica `bitacora_viajes` en Realtime tras crear la tabla | 0006, 0011 |
| `0016_nomina_rpc.sql` | función `fn_resumen_nomina` para el cálculo de nóminas sin persistencia | 0006, 0015 |
| `0017_estadisticas_rpc.sql` | función `fn_estadisticas` con KPIs y cuatro desgloses dinámicos, sin persistencia | 0006 |
| `0018_estadisticas_tiros_rpc.sql` | ajusta `fn_estadisticas` para excluir viajes sin tiros y recalcular sus porcentajes sobre el subconjunto | 0017 |
| `0019_estadisticas_km_rpc.sql` | amplía `fn_estadisticas` con kilómetros por operador y por unidad usando `destinos.km`, sin persistencia | 0018 |
| `0020_estadisticas_km_filtro_rpc.sql` | agrega parámetros opcionales de fecha a `fn_estadisticas` para filtrar solo los kilómetros por operador y por unidad, sin persistencia | 0019 |

Los catálogos (`operadores`, `unidades`, `destinos`) no dependen entre sí y pueden crearse en paralelo. `bitacora_viajes` guarda snapshots de texto de los tres catálogos y no tiene llaves foráneas hacia ellos; `cuentas` es independiente de todo el resto del modelo.

### 4.2 Modelo de datos

```sql
-- cuentas (autenticación propia, sin Supabase Auth ni correo)
id uuid PK DEFAULT gen_random_uuid()
usuario text NOT NULL                    -- minúsculas, trim, único (índice lower(usuario))
contrasena_hash text NOT NULL            -- bcrypt; nunca se guarda la contraseña en claro
creado_en / actualizado_en timestamptz

-- operadores
id uuid PK
nombre, apellido_paterno, apellido_materno text NOT NULL
creado_en / actualizado_en
-- Sin columna activo: el borrado es físico mediante DELETE.

-- unidades
id uuid PK
placas text NOT NULL                    -- único global (sin estatus de baja)
marca text NOT NULL                     -- freightliner | international | chevrolet
modelo smallint NOT NULL                -- 1950–2100
no_motor text NOT NULL
niv char(17) NOT NULL                   -- exactamente 17 alfanuméricos
creado_en / actualizado_en
-- Sin columna activo: el borrado es físico mediante DELETE.

-- destinos
id uuid PK
destino text NOT NULL                   -- único global (sin estatus de baja)
km numeric(10,2) NOT NULL               -- > 0
requiere_tiros boolean GENERATED ALWAYS AS
  (translate(lower(destino), 'áàäâãéèëêíìïîóòöôõúùüûñ',
    'aaaaaeeeeiiiiooooouuuun') LIKE '%refrigerado%') STORED
creado_en / actualizado_en
-- Sin columna activo: el borrado es físico mediante DELETE.

-- bitacora_viajes
id uuid PK
fecha date NOT NULL
operador_id text NOT NULL               -- snapshot "nombre apellido_paterno"; sin FK
unidad_id   text NOT NULL               -- snapshot de las placas; sin FK
destino_id  text NOT NULL               -- snapshot del nombre del destino; sin FK
numero_tiros integer NULL               -- > 0 cuando aplica
creado_en / actualizado_en

-- Sin tabla de snapshot: fn_estadisticas() calcula KPIs y desgloses
-- al momento desde bitacora_viajes y los catálogos vigentes.
```

### 4.3 Relaciones

```txt
cuentas                  (tabla aislada, sin relaciones)
operadores               (catálogo independiente: la bitácora guarda su snapshot)
unidades                 (catálogo independiente: la bitácora guarda su snapshot)
destinos                 (catálogo independiente: la bitácora guarda su snapshot)
```

### 4.4 Índices

- `bitacora_viajes(fecha)`
- `bitacora_viajes(operador_id)`, `(unidad_id)`, `(destino_id)`
- `bitacora_viajes(fecha, operador_id)`
- Único global `lower(placas)` en `unidades`
- Único global `lower(destino)` en `destinos`
- Único global `lower(usuario)` en `cuentas`

### 4.5 Reglas de integridad en PostgreSQL

- Trigger de `trim + lower` en `cuentas.usuario` y en los textos de catálogos (nunca sobre `contrasena_hash`).
- `CHECK` de longitud y caracteres en `cuentas.usuario`: mínimo 6, solo letras con acentos y números.
- `CHECK` de longitud mínima del hash y ausencia de espacios en `contrasena_hash`.
- `niv` con exactamente 17 caracteres alfanuméricos.
- `modelo` entre 1950 y 2100; `km > 0`.
- `marca` restringida a `freightliner`, `international` y `chevrolet`.
- `CHECK` de `numero_tiros` contra el snapshot del destino:
  - si `destino_id` contiene "refrigerado" (sin distinguir mayúsculas ni acentos) → obligatorio y mayor a 0;
  - si no lo contiene → debe ser `NULL`.
- La misma regla se valida en Zod/Server Actions usando el destino seleccionado al momento de capturar o editar el viaje.
- Trigger compartido `set_actualizado_en()`.
- Sin triggers de snapshot: las estadísticas se calculan al momento por RPC.
- **Borrado de operadores, unidades y destinos:** la aplicación ejecuta `DELETE` físico. La bitácora no tiene FK hacia los catálogos; guarda snapshots de texto (`operador_id = "nombre apellido_paterno"`, `unidad_id = "placas"` y `destino_id = "destino"`) y el `numero_tiros` ya capturado, por lo que los viajes históricos permanecen intactos.
- La regla de "refrigerado" se calcula en `requiere_tiros` con `translate` inmutable, sin depender de `unaccent` en una columna generada.

### 4.6 RLS

- Habilitado en todas las tablas.
- Catálogos y bitácora: `select/insert/update/delete` solo para el rol `authenticated`.
- `cuentas`: RLS habilitado **sin políticas**. Solo el cliente `service_role` (exclusivamente en Server Actions del módulo auth) puede leerla o escribirla. El navegador nunca la consulta.
- Ningún acceso anónimo a datos de negocio.
- Sin roles ni propietarios por fila: todos los usuarios autenticados comparten los datos de la flotilla, conforme a la especificación.

---

## 5. Autenticación (usuario + contraseña, sin correo)

### 5.1 Modelo y almacenamiento

- Tabla nativa `cuentas`: `id`, `usuario`, `contrasena_hash`, `creado_en`, `actualizado_en`.
- `usuario`: `trim` + minúsculas, mínimo 6, solo letras (con acentos) y números, sin caracteres especiales, único.
- Contraseña: `trim` + minúsculas (conforme a RN-1.4 de la Master Spec), mínimo 6, admite caracteres especiales. Se aplica `bcrypt` con costo 10–12 y solo se persiste el hash.
- **No existe columna `correo` ni flujo con `auth.users`, `perfiles`, enlaces mágicos o callbacks de correo.**
- Elección de hash: `bcryptjs` en Server Actions para mantener la lógica en TypeScript; si se prefiere no cargar la librería, `pgcrypto` con `crypt(..., gen_salt('bf', 10))` es equivalente y se encapsula en una función `security definer`.

### 5.2 Registro

1. Formulario pide usuario y contraseña (sin correo).
2. Server Action normaliza (`trim`, minúsculas) y valida con Zod.
3. Verifica duplicado y, si existe, responde con aviso "El usuario ya está registrado" (también se captura la violación `23505` como defensa final).
4. Genera el hash y lo inserta con el cliente admin de servidor.
5. Responde con notificación de registro exitoso y redirige al login.

### 5.3 Inicio de sesión y sesión

1. Formulario pide usuario y contraseña.
2. Normaliza el usuario; busca la cuenta por `lower(usuario)` desde el servidor.
3. Compara la contraseña con `bcrypt.compare` (o `crypt` en Postgres).
4. Si falla, mensaje genérico "Usuario o contraseña incorrectos" (no revela si el usuario existe).
5. Si acierta, se emite un JWT firmado con `SUPABASE_JWT_SECRET` (`HS256`) con claims `sub = cuentas.id`, `role = authenticated`, `aud = authenticated`, `exp ≈ 7 días`.
6. El JWT se guarda en la cookie `tc_session` (`httpOnly`, `secure`, `sameSite=lax`, `path=/`). El middleware lo valida con `jose` y protege `(dashboard)`.
7. **Integración con Supabase:** `createServerClient` usa la opción `accessToken` para enviar el JWT; así PostgREST y RLS lo tratan como `authenticated`. El cliente de Realtime obtiene un token vigente desde `/api/sesion/token` y llama `realtime.setAuth(token)`.
8. **Logout:** elimina la cookie y redirige al login.
9. Renovación deslizante: si al token le quedan menos de 2 días, el middleware emite uno nuevo.

> Si el proyecto Supabase migra a *JWT signing keys* y deja de aceptar el secreto legado, se usa la clave de firma asimétrica correspondiente; el resto del flujo no cambia. Como alternativa de contingencia, todo el acceso a datos puede pasar por Server Actions con `service_role`, manteniendo Realtime deshabilitado para datos sensibles.

### 5.4 Recuperación de contraseña (simplificada, sin correo)

1. El usuario entra a `/recuperar` e ingresa solo su nombre de usuario.
2. El servidor normaliza el usuario y consulta `cuentas`.
3. **Si no existe:** se muestra el aviso "El usuario no está registrado" y no se habilita el resto del formulario.
4. **Si existe:** se habilita en la misma pantalla el campo de nueva contraseña (con opción de mostrarla/ocultarla).
5. Al enviar: se valida longitud y caracteres, se normaliza a minúsculas, se genera el nuevo hash y se actualiza el registro.
6. Se notifica "Contraseña actualizada correctamente" y se redirige al login.
7. No se envía correo, no se generan enlaces y no se usa el callback de Supabase Auth.

### 5.5 Validaciones

- Usuario: mínimo 6 caracteres, solo letras con acentos y números, sin caracteres especiales; `trim` y minúsculas.
- Contraseña: mínimo 6 caracteres, letras, números y caracteres especiales; `trim` y minúsculas según la especificación.
- Ambos campos obligatorios en registro, login y recuperación.
- Confirmación de contraseña en registro y recuperación (validación de coincidencia en cliente y servidor) como mejora de UX, sin alterar el contrato de la spec.

### 5.6 Controles de seguridad

- Cookie de sesión `httpOnly`; el JWT nunca se guarda en `localStorage`.
- Hash bcrypt con costo 10–12; nunca se registra en logs ni se devuelve al cliente.
- Mensajes de login genéricos para evitar enumeración de usuarios.
- Autocompletado restringido en login, registro y recuperación: formulario y campo usuario con `autoComplete="off"`, contraseñas con `new-password` y sin identificadores genéricos `username`/`email`.
- **Riesgo aceptado:** al restablecer solo con el nombre de usuario, cualquiera que lo conozca podría cambiar la contraseña. Mitigaciones previstas:
  - limitar intentos por usuario/IP (contador en servidor o tabla auxiliar),
  - registrar eventos de recuperación para auditoría,
  - opcionalmente exigir un código de recuperación entregado al registrarse o aprobación manual.
- `service_role` solo se usa en el módulo auth; jamás se expone con prefijo `NEXT_PUBLIC_`.

---

## 6. Estrategia de sincronización Realtime

**Objetivo:** que un cambio hecho en escritorio aparezca en móvil (y viceversa) sin recargar, para `operadores`, `unidades`, `destinos` y `bitacora_viajes`.

1. **Publicación:** agregar las cuatro tablas operativas (`operadores`, `unidades`, `destinos` y `bitacora_viajes`) a `supabase_realtime` y usar `replica identity full` para recibir la fila completa en los eventos. `cuentas` no se publica.
2. **Cliente único:** `createBrowserClient` de `@supabase/ssr` como singleton para evitar múltiples conexiones WebSocket; tras inicializar, se aplica `realtime.setAuth(token)` con el JWT de sesión.
3. **Hook genérico** `useRealtimeCollection({ table, initialData, filter })`:
   - se suscribe a `postgres_changes` con `event: '*'` y `schema: 'public'`;
   - aplica el cambio al estado local por `id` (insertar, reemplazar o retirar), sin recargar toda la tabla;
   - limpia el canal con `removeChannel` al desmontar.
4. **Un canal por página**, no uno por fila ni por componente.
5. **Resincronización:** al pasar a `SUBSCRIBED` (incluida la reconexión tras perder red) se hace una recarga silenciosa para recuperar eventos perdidos. En `CHANNEL_ERROR`/`TIMEOUT` se reintenta con backoff.
6. **Borrado real de operadores, unidades y destinos:** llega como `DELETE` y la fila se retira del estado local. La bitácora no se modifica porque guarda sus propios snapshots de operador, unidad y destino.
7. **Evitar duplicados:** claves por `id`; en altas optimistas se usa un id temporal y se reconcilia con el id real que llega por Realtime.
8. **Nóminas:** escucha `bitacora_viajes` solo si el usuario tiene un rango activo y recalcula con *debounce* local (aprox. 500 ms).
9. **Estadísticas:** escucha `bitacora_viajes`, `operadores`, `unidades` y `destinos` en un solo canal; con *debounce* de 500 ms invalida la caché local y recalcula los indicadores.
10. **Seguridad:** Realtime respeta RLS; los clientes sin JWT válido no reciben eventos.
11. **Multi-dispositivo:** cada dispositivo mantiene su propia sesión y su propio canal; no hay enrutamiento por dispositivo. La sincronización es por proyecto Supabase, con latencia típica menor a un segundo.

No se contempla modo offline/PWA. Si se requiriera, sería una fase adicional con cola de mutaciones.

---

## 7. Nóminas

### 7.1 Formato de salida

```txt
Buen día, esta es la nómina de la semana
Del 10 al 19 de octubre del 2026

*Gerardo Santiago:* 1 Celaya
- Lunes Celaya

*Julio Soriano:* 1 Celaya, 1 Tlapa
- Domingo Celaya
- Lunes Tlapa

*Juan Perez:* 2 Refrigerados
- Martes 2 tiros / Tarifa A
- Jueves 3 tiros / Tarifa B - C

Total de viajes: 5
```

### 7.2 Reglas de formato

- Rango inclusivo en ambas fechas; fechas en español, días capitalizados y meses en minúsculas.
- Encabezado sin punto final:
  - mismo día: `Del 10 de octubre del 2026`;
  - mismo mes: `Del 10 al 19 de octubre del 2026`;
  - mismo año: `Del 27 de octubre al 3 de noviembre del 2026`;
  - entre años: `Del 28 de diciembre del 2026 al 3 de enero del 2027`.
- Operadores ordenados alfabéticamente y capitalizados. En cada bloque, el nombre y los dos puntos se envuelven en asteriscos simples para negritas de WhatsApp: `*Alejandro Martinez:* 1 Celaya, 1 Explanada`.
- Resumen del operador por destino; los destinos con `"refrigerado"` se agrupan como `1 Refrigerado` o `N Refrigerados`; el resto por nombre. Orden: cantidad descendente y luego alfabético.
- Detalles agrupados por día de la semana en orden `Domingo` a `Sábado`; dentro del mismo día, fecha ascendente y una línea por viaje.
- Viajes a destinos refrigerados: `- <Día> <N> tiros / Tarifa <A|B>`, con tarifa `A` para 1–2 tiros y `B` para 3 o más. Si el destino es exactamente `Refrigerado C`, se añade ` - C`.
- Viajes normales: `- <Día> <Destino>`.
- Total final: `Total de viajes: N`, contando todos los viajes del periodo.
- Se incluyen los viajes históricos cuyo operador ya no exista en el catálogo, usando el snapshot guardado en la bitácora.
- Un rango válido sin viajes muestra el encabezado y `Total de viajes: 0`.
- Estado inicial del `textarea`: `"No se ha seleccionado un rango de fechas"`.
- Botón de copiado con confirmación visual y *fallback* para navegadores sin Clipboard API.
- Botón `Limpiar nómina` deshabilitado hasta que exista una nómina generada; al pulsarlo reinicia fechas, texto, rango activo, errores y estado de copiado, sin tocar Supabase.
- Si `fecha_final < fecha_inicio`, se rechaza con una notificación/alerta, sin mensaje de error debajo de `Fecha final`.

### 7.3 Implementación

- Función SQL `fn_resumen_nomina(p_inicio date, p_fin date)` en `0016_nomina_rpc.sql`; devuelve operador, destino, fecha, número de tiros y conteo de viajes agrupados.
- La función usa `security invoker` para respetar la RLS de `bitacora_viajes` con el JWT del usuario.
- Formateo del texto en `modules/nominas/lib/{generar-nomina.ts, plantilla.ts}`.
- Sin persistencia: se genera cada vez que se solicita.
- Realtime sobre `bitacora_viajes` con *debounce* de 500 ms mientras hay un rango activo.
- Copiado con Clipboard API y respaldo mediante `textarea` temporal + `document.execCommand("copy")`; el texto copiado conserva los asteriscos de negritas.
- Limpieza en `NominasClient` con estado local: reinicia fechas, texto por defecto, rango activo, errores y copiado; incrementa el contador de solicitudes para descartar regeneraciones en curso.
- Sin `localStorage` ni otra persistencia para la nómina.
- Validación de fechas con Zod en el cliente y en la Server Action. El rango invertido se registra como `formError` para mostrarse solo en la notificación, sin error de campo en `Fecha final`.

### 7.4 Interfaz

- Etiquetas `Fecha de inicio` y `Fecha final` sin asteriscos y con `font-semibold`.
- `textarea` de vista previa con alto responsive de `45vh`, mínimo `255px`, máximo `450px`, sin redimensionado manual y scroll interno solo cuando el texto excede el alto.
- Rango invertido: únicamente notificación/alerta; sin mensaje rojo bajo `Fecha final`.
- Acciones en una sola fila desde `md` y apiladas al 100% en móvil: `Generar nómina`, `Limpiar nómina` y `Copiar`; la fila permite salto de línea si el ancho no alcanza.
- `Limpiar nómina` usa variante `outline` y se deshabilita mientras no haya un rango activo o haya una generación en curso.

---

## 8. Estadísticas

### 8.1 Cálculo y datos

- Función `fn_estadisticas(p_km_operador_inicio date, p_km_operador_fin date, p_km_unidad_inicio date, p_km_unidad_fin date)` en `0020_estadisticas_km_filtro_rpc.sql`, con los cuatro parámetros opcionales (`default null`); `stable` y `security invoker` para respetar la RLS.
- La migración retira la firma anterior sin parámetros, crea la nueva firma y conserva los `GRANT EXECUTE` para `authenticated`.
- Los parámetros se aplican únicamente en los CTE de kilómetros por operador y por unidad mediante comparaciones inclusivas contra `bitacora_viajes.fecha`; los KPIs y los desgloses de viajes permanecen históricos.
- Devuelve un `jsonb` con:
  - KPIs: `total_viajes` (bitácora), `total_destinos`, `total_operadores` y `total_unidades` (catálogos vigentes).
  - `viajes_por_destino`, `viajes_por_operador`, `viajes_por_unidad` y `viajes_por_tiros`.
  - `kilometros_por_operador` y `kilometros_por_unidad`, con `etiqueta`, `viajes` y `km`.
  - Cada fila de viajes: `etiqueta`, `viajes` y `porcentaje` (numérico con un decimal).
- Los desgloses de viajes usan los snapshots de la bitácora; incluyen catálogos eliminados.
- `viajes_por_tiros` excluye los viajes sin tiros y calcula sus porcentajes sobre el total de viajes con tiros.
- Destinos, operadores y unidades usan como denominador el total general de viajes; `0.0%` si el denominador es cero.
- Los kilómetros se obtienen de `destinos.km` con `left join` por nombre normalizado; no hay snapshot en `bitacora_viajes`.
- Si el destino ya no existe en el catálogo, el viaje cuenta en `viajes` pero aporta `0 km`.
- El km de cada destino se redondea a entero antes de sumarse (`round(km)`), de modo que el total acumulado es entero.
- Las tablas de kilómetros se ordenan por `km desc` y, en empate, por `etiqueta asc`.
- En las tablas de kilómetros, un parámetro vacío no restringe; si `inicio > fin`, la acción envía `null` para ese par de fechas y la interfaz muestra una advertencia, sin afectar a la otra tabla.
- No existe tabla de snapshot ni se persisten resúmenes.

### 8.2 Caché y actualización

- Caché en `localStorage` bajo `tc:estadisticas:v4` con vigencia de 5 minutos. La entrada incluye la combinación de fechas de kilómetros y solo se reutiliza si coincide con la selección actual; se conserva únicamente la última combinación consultada. La versión `v4` evita reutilizar payloads anteriores sin soporte de filtros.
- Primera visita: skeleton de carga. Visita con caché compatible: se muestra de inmediato; si expiró, se refresca en segundo plano.
- Botón `Actualizar` (ancho completo en móvil, a la derecha del título en escritorio) ignora la caché, usa los rangos activos y notifica el resultado.
- Realtime en un solo canal sobre `bitacora_viajes`, `operadores`, `unidades` y `destinos`, con *debounce* de 500 ms y reconexión con backoff.
- Cualquier evento de Realtime o actualización manual invalida la caché antes de recalcular.

### 8.3 Interfaz

- KPIs en cuadrícula de 1 columna en móvil, 2 en `sm` y 4 en `xl`.
- Cuatro tarjetas de tabla en 1 columna en móvil y 2 en `xl`, con 5 filas por página y paginación en cliente.
- Todas las tablas comparten una altura mínima estable aplicada al contenedor (`min-h-[15rem]`), de modo que las filas se alinean arriba, el espacio vacío queda debajo y el paginador no se desplaza al mostrar menos de 5 registros.
- Columnas: categoría, viajes y porcentaje; la columna `#` se oculta en móvil.
- Etiquetas capitalizadas para mostrar (`capitalizar`) en destinos y operadores. Las placas de unidad se muestran en mayúsculas y los números de tiros tal cual.
- La tabla de tiros solo muestra viajes con tiros; si no hay, muestra `Sin viajes con tiros registrados.`
- Sección separada `Kilómetros recorridos` debajo de las cuatro tablas, con `Kilómetros por operador` y `Kilómetros por unidad` en una cuadrícula de 1 columna en móvil y 2 en `xl`.
- Las tablas de kilómetros usan las columnas `#`, `Operador`/`Unidad`, `Viajes` y `Km recorridos`, con 5 filas por página y la misma altura mínima estable del contenedor.
- Cada tarjeta de kilómetros incluye su propia fila de filtros con `Fecha inicio`, `Fecha fin` y botón `Limpiar filtros` (`outline`). Los controles se apilan al 100% en móvil y se alinean horizontalmente desde `md`, con salto de línea si el ancho no alcanza.
- Los rangos son independientes por tabla; cambiar o limpiar uno regresa solo esa tabla a la página 1 y muestra una advertencia si el rango está invertido.
- La columna `Viajes` y los kilómetros de cada tabla respetan su rango activo; sin fechas, muestran el histórico completo.
- Si una tabla filtrada no tiene viajes, conserva cabecera, altura y paginador, y muestra un mensaje de rango sin viajes.
- El kilometraje se formatea con separador de miles y sufijo `km` (`formatearKilometros`); los operadores se capitalizan y las placas se muestran en mayúsculas.
- Sin gráficas. Título oculto en móvil y botones con los estilos sólidos de la plantilla maestra.

---

## 9. Plan de trabajo modular

| Fase | Entregable | Depende de | Puerta de salida |
| :--- | :--- | :--- | :--- |
| **0. Fundaciones** | Proyecto Next.js + TypeScript + Tailwind, componentes base propios, estructura de carpetas, Supabase local/cloud, tipos generados, CI | — | Compila; lint y typecheck limpios; conexión a Supabase verificada |
| **1. Autenticación** | Tabla `cuentas`, hash bcrypt, registro, login, recuperación sin correo, JWT + cookie, middleware, RLS, `/api/sesion/token` | 0 | Escenarios 1–4 del Módulo 1 + recuperación con usuario inexistente |
| **2. Catálogos** | Operadores, Unidades y Destinos: CRUD, validaciones, borrado real de los tres catálogos, Realtime, responsive | 1 | Gherkin de Módulos 2, 3 y 4 |
| **3. Bitácora** | CRUD, selects dinámicos, campo condicional de tiros, snapshots históricos, filtros por rango de fechas/operador/unidad, Realtime | 2 | Escenarios 1–6 del Módulo 5 |
| **4. Nóminas** | RPC de resumen, tarifas A/B, plantilla de texto, copiado, limpieza, validación de fechas, Realtime | 3 | Escenarios 1–8 del Módulo 6 |
| **5. Estadísticas** | RPC dinámica con filtros opcionales de fecha para kilómetros, caché local v4, KPIs, cuatro tablas de viajes, dos tablas de kilómetros con rango independiente, porcentajes, paginación, Realtime | 3 | Escenarios 1–13 del Módulo 7 |
| **6. Cierre** | E2E Playwright, pruebas negativas de RLS, accesibilidad, despliegue | 1–5 | Suite completa en verde |

**Ruta crítica:** `0 → 1 → 2 → 3 → (4 ∥ 5) → 6`.

Las fases 4 y 5 pueden solaparse una vez cerrada la bitácora. Operadores, unidades y destinos pueden desarrollarse en paralelo dentro de la fase 2.

---

## 10. Costo cero (Free Tier)

La arquitectura se mantiene dentro de los planes gratuitos con estas condiciones:

| Servicio | Plan | Uso previsto vs. límite |
| :--- | :--- | :--- |
| Next.js | — | Open source, sin costo |
| Vercel | Hobby | Funciones serverless y ancho de banda suficientes para una app interna de bajo tráfico |
| Supabase | Free | PostgreSQL 500 MB, 5 GB de egress, Realtime 200 conexiones concurrentes y ~2M mensajes/mes; la bitácora y los catálogos ocupan pocos MB |
| Hash bcrypt | — | Se ejecuta en la función serverless; no requiere servicio externo |
| Auth | Propia | Sin costo: no se usa Supabase Auth de pago ni proveedores de correo |

**Decisiones para no salir del Free Tier:**

- Estadísticas con RPC de agregación y caché local de 5 minutos en lugar de recalcular en cada visita.
- Realtime solo en 4 tablas (`operadores`, `unidades`, `destinos` y `bitacora_viajes`), un canal por página y sin publicar `cuentas`.
- Sin almacenamiento de archivos, sin cron de pago y sin correos transaccionales.
- Paginación en cliente porque el resultado agregado es pequeño.
- Sin dependencias de servicios de pago.

**Salvedades honestas:**

- **Vercel Hobby** está pensado para uso personal/no comercial. Si el despliegue se considera comercial, Vercel podría exigir el plan Pro. Para uso interno de bajo volumen se puede mantener en Hobby, o desplegar en una alternativa gratuita (por ejemplo, un servidor propio o un host con plan free) sin cambiar el código.
- **Supabase Free** pausa proyectos inactivos tras ~7 días; se reactivan manualmente sin costo. Para evitarlo, basta una visita periódica o una tarea de keep-alive.
- Los límites anteriores son los publicados al momento de este plan; si Supabase o Vercel los cambian, se revisa el consumo antes de escalar.

**Conclusión:** técnicamente el sistema completo (Next.js, Vercel, Supabase PostgreSQL/Realtime y autenticación propia) cabe en el Free Tier y no genera costos recurrentes para el volumen previsto, con las salvedades contractuales de Vercel Hobby indicadas arriba.

---

## 11. Riesgos controlados y supuestos

### 11.1 Riesgos controlados

- **Recuperación sin correo:** resuelta con usuario + nueva contraseña; se acepta el riesgo de suplantación y se mitiga con límites de intentos y auditoría.
- **Pérdida de historial al eliminar operadores:** evitada porque la bitácora guarda un snapshot del operador y no depende de la fila del catálogo.
- **Regla de "refrigerado" frágil:** centralizada en una columna generada de `destinos`, no en comparaciones dispersas de la UI.
- **Consultas repetitivas en Estadísticas:** amortiguadas con caché local de 5 minutos y Realtime con debounce.
- **Contraseñas:** solo se guarda el hash bcrypt; la contraseña se normaliza a minúsculas por requisito de la spec (reduce entropía, se compensa exigiendo mayor longitud).
- **Borrado físico accidental de operadores, unidades o destinos:** el modal de confirmación es obligatorio; la bitácora conserva sus snapshots y no tiene llaves foráneas hacia los catálogos.
- **Exposición de `cuentas`:** RLS sin políticas y acceso solo con `service_role` desde el servidor.

### 11.2 Supuestos menores

- Se elimina por completo el campo `correo` y toda dependencia de Supabase Auth.
- Ningún catálogo conserva estatus `activo`: operadores, unidades y destinos se eliminan con `DELETE` y la bitácora guarda sus snapshots.
- La aplicación usa la zona horaria `America/Mexico_City` para mostrar fechas.
- Los límites del Free Tier se mantienen durante la operación normal.
- La palabra "refrigerado" se detecta sin distinguir mayúsculas ni acentos; un destino llamado "no refrigerado" también activaría la regla.

---

## 12. Criterios de aceptación por módulo

- **Autenticación:**
  - registro exitoso solo con usuario y contraseña, sin solicitar correo;
  - validación de campos vacíos y longitud mínima de 6;
  - usuario duplicado notificado;
  - login válido y login inválido con mensaje genérico;
  - recuperación: usuario inexistente muestra "El usuario no está registrado";
  - recuperación: usuario existente permite establecer nueva contraseña, normalizarla a minúsculas, hashearla y actualizarla;
  - contraseña nunca visible ni almacenada en claro; cookie de sesión `httpOnly`;
  - ningún formulario o ruta menciona correo electrónico.
- **Catálogos:** alta, consulta, edición, eliminación lógica con confirmación, validaciones de formato y unicidad.
- **Bitácora:** selects precargados con "Seleccionar opción", campo de tiros condicional, filtros por rango inclusivo de fechas (`Fecha inicio`/`Fecha fin`) combinados con operador y unidad, aviso y omisión del rango cuando está invertido, limpieza completa y paginación estable, edición y eliminación con confirmación.
- **Nóminas:** estado inicial, generación por rango, tarifas A/B, validación de fechas obligatorias y rango invertido, copiado al portapapeles, limpieza completa de la vista y actualización Realtime con *debounce*.
- **Estadísticas:** KPIs globales, desgloses con porcentaje de un decimal, filtro de tiros sobre viajes refrigerados, placas en mayúsculas, kilómetros por operador y unidad con rango de fechas independiente por tabla, validación de rango invertido, paginación, caché local v4 de 5 minutos, botón `Actualizar` y Realtime con *debounce*.
- **Tema visual:** modo claro/oscuro en toda la aplicación, preferencia del sistema por defecto, elección manual persistida en `localStorage`, ausencia de destellos al cargar, interruptor accesible en header, menú móvil y autenticación, y cobertura de tablas, filtros, tarjetas, formularios, modales y paginación sin alterar Supabase.

---

## 13. Tema visual (claro/oscuro)

### 13.1 Estrategia

- Tailwind CSS 4 con variante personalizada `dark` basada en la clase `.dark` aplicada al elemento `<html>` (`@custom-variant dark (&:where(.dark, .dark *))`).
- Los componentes compartidos (`Button`, `Card`, `Dialog`, `Input`, `Select`, `Textarea`, `Table`, `Pagination`, `Badge`, `Toast`, `Skeleton`) incluyen sus variantes `dark:`; los módulos solo ajustan textos, bordes y acentos específicos.
- Los botones sólidos de acción principal y destructiva conservan su color de marca o rojo en ambos temas; la página activa de la paginación sigue como texto plano sin fondo azul.

### 13.2 Inicialización y persistencia

1. El layout raíz incluye un script en línea en `<head>` que se ejecuta antes del primer pintado.
2. El script lee `localStorage["tc:theme"]`; si contiene `light` o `dark`, esa elección prevalece.
3. Si no existe elección manual, usa `window.matchMedia("(prefers-color-scheme: dark)")`.
4. Aplica o retira `dark` en `<html>`, ajusta `color-scheme` y el layout declara `suppressHydrationWarning`.
5. `ThemeSync` escucha cambios del sistema y los aplica solo mientras no haya una preferencia manual.
6. `ThemeToggle` alterna el tema, actualiza `color-scheme` y guarda `light` o `dark` en `localStorage`. La preferencia nunca se envía a Supabase.

### 13.3 Ubicación del interruptor

- **Escritorio:** header del dashboard, junto al botón `Cerrar sesión`.
- **Móvil:** pie del menú hamburguesa, junto a `Cerrar sesión`.
- **Autenticación:** esquina superior derecha de `/login`, `/registro` y `/recuperar`.
- **Accesibilidad:** botón `outline` con ícono de luna/sol, `aria-label="Alternar modo claro y oscuro"`, tooltip, foco visible y `cursor-pointer`.

---

*Fin del plan. La siguiente fase corresponde a la generación de tareas por módulo.*
