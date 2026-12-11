# Spec: Trucking Managment

## Metadatos

- **Proyecto:** Trucking Managment
- **Tipo:** Aplicación Web
- **Version:** 1.0.0
- **Estado:** Borrador
- **Stack Tecnológico:** Next.js 16.4.6 (App Router), Tailwind CSS, Supabase
- **Soporte de Dispositivo:** Desktop y Mobile

---

## Visión General del Sistema

### 1. Descripción

Aplicación web enfocada en la administración de flotillas de transporte con autenticación y base de datos. El sistema facílita la administración mediante 6 secciones dedicadas al manejo de:

- Operadores
- Unidades
- Destinos
- Bitácora de viajes
- Nóminas
- Estadísticas

Con un diseño moderno adaptado para versiones desktop y mobile.

### 2. Requisitos Generales

- **RG-01 (Autenticación):** El sistema debe contar con un módulo de autenticación de usuarios.
- **RG-02 (Catálogos fundamentales):** El sistema debe administrar de forma centralizada y asíncrona los catálogos fundamentales: **Operadores**, **Unidades** y **Destinos**.
- **RG-03 (Catálogos dinámicos):** El sistema debe administrar de forma centralizada y asíncrona los catálogos dinámicos: **Bitácora de viaje**, **Nóminas** y **Estadísticas**
- **RG-04 (Interfaz):** El diseño debe ser responsive para pantallas desktop y mobile utilizando Tailwind CSS.
- **RG-05 (Persistencia):** El sistema debe contar con una base de datos realtime en Supabase que permita la persistencia de datos de los siguientes catálogos: **Operadores**, **Unidades**,**Destinos** y **Bitácora de viajes**.
- **RG-06 (Información dinámica):** El sistema debe ser capas de generar la información de los catálogos: **Nóminas** y **Estadísticas** de forma dinámica mediante los datos registrados previamente en los catálogos anteriores.

---

# Guía Global de Diseño y Estándares de IU (UI/UX)

## 1. Objetivo y alcance

Esta guía define los estándares visuales e interactivos obligatorios para **todos los módulos del sistema**: Autenticación, Operadores, Unidades, Destinos, Bitácora de viajes, Nóminas y Estadísticas.

Sus reglas son transversales: cualquier componente nuevo o modificado debe cumplirlas, sin importar el módulo al que pertenezca. En caso de conflicto entre una decisión visual puntual y esta guía, prevalece la guía global.

## 2. Comportamiento de botones

- **UI-01 (Cursor interactivo):** Todo elemento accionable que se comporte como botón (`<button>`, enlaces de acción o componentes equivalentes) debe mostrar obligatoriamente `cursor-pointer` al pasar el cursor.
- **UI-01.1 (Excepción de estado deshabilitado):** Cuando el botón esté deshabilitado o en estado de carga, debe mostrar `cursor-not-allowed` y no ejecutar acciones.
- **UI-02 (Hover sutil):** Todo botón interactivo debe tener un efecto de hover perceptible pero sutil, acompañado de una transición suave (por ejemplo, `transition-colors`).
- **UI-02.1 (Hover coherente con la variante):** El hover debe reforzar la función del botón: oscurecer o intensificar ligeramente su color de fondo, borde o texto, sin cambios bruscos ni animaciones excesivas.
- **UI-03 (Foco visible):** Todos los botones deben conservar un indicador de foco visible (`focus-visible`) para navegación por teclado.
- **UI-04 (Consistencia):** Las acciones equivalentes deben usar el mismo componente y la misma variante visual en toda la aplicación.

## 3. Acciones de tabla basadas en íconos

Los botones de acción de las tablas deben ser minimalistas, basados en íconos, con tooltip flotante y hover sutil. No se usan botones con texto ni fondos sólidos permanentes en la columna `Acciones`.

| Acción | Ícono | Color base | Hover |
| :--- | :--- | :--- | :--- |
| **Editar** | Lápiz | Azul (`text-sky-600`) | Fondo azul tenue (`hover:bg-sky-50`) y texto `hover:text-sky-700` |
| **Eliminar** | Bote de basura | Rojo (`text-red-600`) | Fondo rojo tenue (`hover:bg-red-50`) y texto `hover:text-red-700` |
| **Acción principal** | Ícono + texto | Color de marca sólido | Tono de marca más oscuro |
| **Acción neutra/secundaria** | Texto o ícono | Neutro suave o blanco | Fondo neutro ligeramente más oscuro |

- **UI-05 (Semántica del color):** El azul se reserva para acciones constructivas o de edición; el rojo se reserva para eliminación o acciones destructivas. En la tabla, ambos se expresan con el color del ícono y un fondo tenue solo en hover.
- **UI-06 (Contraste):** La combinación de fondo, borde y texto debe mantener contraste suficiente para ser legible, incluso en su estado de hover.
- **UI-07 (Confirmación destructiva):** La eliminación siempre requiere confirmación en un modal. El botón que confirma la eliminación usa rojo sólido para reforzar la advertencia.
- **UI-07.1 (Tooltips):** Los botones de acción basados en íconos deben mostrar un tooltip flotante con el nombre de la acción (`Editar` / `Eliminar`) al pasar el cursor o al recibir foco por teclado.

## 4. Limpieza en modales de formulario

- **UI-08 (Sin texto redundante al pie):** Los modales de formulario deben mantenerse limpios. No deben incluir textos de ayuda, descripciones redundantes ni párrafos explicativos al final del formulario.
- **UI-09 (Información esencial):** La información necesaria debe comunicarse mediante etiquetas claras, marcadores de posición, campos obligatorios y mensajes de validación junto al campo correspondiente.
- **UI-10 (Descripción del modal):** El encabezado del modal puede incluir una descripción breve únicamente cuando aporte contexto indispensable; no debe repetir el título ni explicar reglas ya visibles en el formulario.
- **UI-11 (Excepción de confirmación):** Los modales de confirmación de acciones destructivas sí pueden incluir una advertencia breve sobre la irreversibilidad o el impacto de la acción.
- **UI-11.1 (Encabezado de tarjeta):** El encabezado de una tarjeta de catálogo debe mostrar únicamente el título y, a la derecha, la acción principal. No se permiten subtítulos redundantes que repitan la función evidente de la tabla.

## 5. Estándares complementarios

- **UI-12 (Responsive):** Toda vista debe adaptarse a desktop y mobile. Las tablas de catálogos conservan su estructura en pantallas pequeñas y se envuelven en un contenedor con desplazamiento horizontal (`overflow-x-auto`), preservando la misma información, acciones y altura mínima.
- **UI-13 (Accesibilidad):** Los botones con icono o acciones repetidas deben incluir `aria-label` descriptivo. Los modales deben declarar título accesible.
- **UI-14 (Columnas de tabla):** Las tablas de catálogos deben presentar columnas separadas y explícitas por campo, con un número consecutivo de fila (`N°`) y una columna final de `Acciones`.
- **UI-15 (Reutilización):** Las reglas visuales deben implementarse en los componentes compartidos de UI (`Button`, `Dialog`, toasts, paginación, etc.) para que los módulos las hereden automáticamente.
- **UI-16 (Paginación minimalista):** Las tablas de catálogos muestran un máximo de **5 registros por página**; el resto se distribuye en la paginación. El número de la página activa debe mostrarse como texto plano, sin fondo sólido. La barra de paginación permanece visible también en el estado vacío. El conteo de registros se expresa de forma directa como `Mostrando X de Y operadores`, donde `X` es la cantidad de registros visibles en la página actual e `Y` el total de registros filtrados.
- **UI-17 (Altura mínima de tabla):** El cuerpo de la tabla debe conservar una altura mínima calculada equivalente a 5 filas compactas, con el fin de evitar saltos visuales al cambiar de página o filtrar cuando hay menos registros. La altura mínima se aplica al contenedor de la tabla, no a la tabla, para que las filas se alineen arriba y el espacio vacío quede debajo de ellas.
- **UI-18 (Estado vacío):** Cuando no haya registros o la búsqueda no devuelva resultados, la cabecera de la tabla debe permanecer visible. El cuerpo muestra un ícono centrado, el título `No se encontraron operadores` y un subtítulo contextual.
- **UI-19 (Barra de navegación superior modular):** Las pestañas de los módulos (`Operadores`, `Unidades`, `Destinos`, `Bitácora`, `Nómina`, `Estadísticas`) se agrupan dentro de un contenedor general sutil, redondeado y con fondo gris claro (`bg-slate-100`), que delimita visualmente el grupo. La pestaña activa se muestra como un bloque blanco con texto e ícono en azul institucional y una sombra sutil. Las pestañas inactivas muestran su ícono y tipografía en gris obscuro (`text-slate-600`) sobre el fondo gris claro del contenedor, garantizando contraste. Las pestañas de módulos aún no disponibles se muestran deshabilitadas con la leyenda `Próximamente`.
- **UI-20 (Encabezados limpios):** La barra de título de una sección muestra únicamente el nombre del módulo a la izquierda y la acción principal a la derecha. No se permiten subtítulos redundantes.
- **UI-21 (Búsqueda a ancho completo):** El input de búsqueda debe ocupar el 100% del ancho disponible de la tarjeta o contenedor y usar un marcador de posición descriptivo de los campos consultados. No lleva etiqueta flotante visible: únicamente el input y su marcador de posición.
- **UI-22 (Marca en la barra superior):** La barra superior muestra únicamente el nombre `TruckingControl`, con tipografía de mayor presencia visual (`text-xl`). No se muestra texto secundario, subtítulo ni leyenda debajo de la marca.
- **UI-23 (Jerarquía del título de sección):** El título de la sección debe renderizarse como un encabezado propio (`h3`) con exactamente las clases tipográficas `text-2xl leading-none font-bold tracking-tight`, sin clases heredadas de componentes compartidos ni utilidades repetidas o conflictivas de tamaño o peso. Se conserva el color neutro oscuro del texto. Para la adaptabilidad, se añaden únicamente las utilidades de visibilidad responsive `hidden md:block`: oculto en móvil (`< md`) y visible desde `md`.
- **UI-24 (Búsqueda sin etiqueta):** El campo de búsqueda de catálogos no muestra la etiqueta flotante `Buscar` encima del input; su función se comunica mediante el marcador de posición descriptivo.
- **UI-25 (Distribución de la barra superior):** La barra superior se distribuye en tres zonas: la marca a la izquierda, el contenedor de módulos al centro y el botón de sesión a la derecha. Debe existir una separación suficiente entre la marca y el contenedor de módulos (`gap-4` en móvil y `gap-8` en escritorio), el contenedor de módulos se expande (`flex-1`) y centra sus pestañas en el espacio disponible entre ambos extremos, y el botón de sesión conserva un margen derecho (`md:mr-4`) para no quedar pegado al borde de la ventana.
- **UI-26 (Navbar móvil):** En pantallas menores a `md` se oculta la barra horizontal de pestañas. La barra superior móvil muestra un botón de menú hamburguesa alineado a la izquierda y la marca `TruckingControl` centrada. A partir de `md` se conserva intacto el header de escritorio con marca a la izquierda, pestañas horizontales al centro y botón de sesión a la derecha.
- **UI-27 (Menú hamburguesa a pantalla completa):** Al desplegarse, el menú móvil se presenta como un drawer fijo (`fixed inset-0`) que ocupa el 100% del ancho y alto de la pantalla, cubriendo todo el contenido inferior con una capa de navegación independiente. Incluye una barra superior propia con el botón de cierre (`X`) accesible y la marca `TruckingControl` centrada. El cuerpo muestra una lista vertical con todas las secciones (`Operadores`, `Unidades`, `Destinos`, `Bitácora`, `Nómina`, `Estadísticas`), conservando los mismos estilos de la sección activa (bloque blanco con texto e ícono en azul) e inactivas (texto e ícono en gris obscuro sobre fondo gris claro), con desplazamiento interno si el contenido excede la altura. Al fondo del drawer se muestra el botón `Cerrar sesión`, siempre visible. El menú se cierra al pulsar la `X` o al seleccionar una sección disponible, y el scroll del documento de fondo queda bloqueado mientras está abierto.
- **UI-28 (Cuerpo móvil):** En pantallas menores a `md` el título de la sección se oculta y el botón de acción principal y el input de búsqueda se disponen en columna (`flex-col`), ocupando ambos el 100% del ancho del contenedor con un espaciado uniforme (`gap`).
- **UI-29 (Cuerpo de escritorio):** A partir de `md` se conserva la estructura de escritorio: título de la sección a la izquierda, botón de acción principal a la derecha e input de búsqueda a ancho completo debajo.
- **UI-30 (Tema inicial y persistencia):** Mientras el usuario no haya elegido un tema manualmente, la interfaz sigue la preferencia del sistema operativo (`prefers-color-scheme`). Si el sistema cambia de tema y no existe una elección manual, la interfaz se actualiza en consecuencia. La elección manual se guarda en `localStorage` bajo la clave `tc:theme` con los valores `light` o `dark` y prevalece sobre el sistema en recargas y sesiones posteriores. Esta preferencia no se persiste en Supabase ni altera la estructura de datos.
- **UI-31 (Prevención de destellos):** Antes del primer renderizado se ejecuta un script en línea desde el layout raíz que lee `localStorage` y `prefers-color-scheme`, aplica o retira la clase `dark` en el elemento `<html>` y ajusta `color-scheme` para que el navegador pinte desde el inicio con el tema correcto. El elemento `<html>` declara `suppressHydrationWarning` para permitir esta inicialización previa a la hidratación.
- **UI-32 (Interruptor accesible):** El tema se alterna con un botón de ícono con variante `outline`, ícono de luna en modo claro y de sol en modo oscuro, `cursor-pointer`, hover, foco visible, `aria-label="Alternar modo claro y oscuro"` y `title` equivalente. En escritorio se ubica en el header junto a `Cerrar sesión`; en móvil, al pie del menú hamburguesa junto a `Cerrar sesión`; en las pantallas de autenticación se ubica en la esquina superior derecha.
- **UI-33 (Cobertura del modo oscuro):** El modo oscuro cubre Autenticación y los seis módulos (`Operadores`, `Unidades`, `Destinos`, `Bitácora`, `Nómina` y `Estadísticas`), incluyendo tablas, filtros, tarjetas, formularios, modales, tooltips, paginación, toasts, esqueletos de carga y estados vacíos. La estrategia es basada en clase (`.dark`) con la variante `dark:` de Tailwind aplicada en los componentes compartidos y en los ajustes específicos de cada módulo.
- **UI-34 (Paleta oscura y reglas conservadas):** En modo oscuro el fondo general usa tonos `slate-950`, las superficies (tarjetas, header, inputs, modales y tablas) usan `slate-900`, los bordes `slate-800`/`slate-700` y los textos `slate-100`/`slate-300`/`slate-400`, conservando contraste suficiente. Los botones de acción principal y destructiva mantienen sus colores sólidos con hover; la página activa de la paginación sigue como texto plano sin fondo azul; la tabla de Bitácora conserva su altura mínima de cinco registros; el diseño responsive se mantiene en escritorio y móvil.
- **UI-35 (Alcance documental):** Las reglas UI-30 a UI-34 son transversales y aplican a todos los módulos y a las pantallas de autenticación, sin modificar las secciones ni los registros persistidos en Supabase.

## 6. Criterios de Aceptación (BDD / Gherkin)

### Escenario 1: Hover y cursor en botones interactivos

- **Dado** que el usuario visualiza cualquier botón interactivo del sistema
- **Cuando** coloca el cursor sobre él
- **Entonces** el cursor cambia a mano (`cursor-pointer`)
- **Y** el botón muestra un cambio de color sutil con transición suave
- **Y** al deshabilitarse, el cursor cambia a `not-allowed`

### Escenario 2: Botones de acción basados en íconos

- **Dado** que el usuario visualiza la columna de acciones de una tabla
- **Cuando** observa el botón "Editar"
- **Entonces** este muestra únicamente un ícono de lápiz en color azul
- **Y** al pasar el cursor muestra el tooltip "Editar" y un fondo azul tenue
- **Y** el botón "Eliminar" muestra un ícono de bote de basura en color rojo
- **Y** al pasar el cursor muestra el tooltip "Eliminar" y un fondo rojo tenue
- **Y** ambos conservan `cursor-pointer` y un hover suave

### Escenario 3: Modal de formulario limpio

- **Dado** que el usuario abre un modal para crear o editar un registro
- **Cuando** el formulario se muestra
- **Entonces** no aparece texto de ayuda ni descripción redundante al pie del formulario
- **Y** la información necesaria se comunica mediante etiquetas, marcadores y validaciones junto a cada campo

### Escenario 4: Navegación superior modular

- **Dado** que el usuario se encuentra en el módulo de Operadores
- **Cuando** observa la barra superior
- **Entonces** las pestañas de los módulos se agrupan en un contenedor general sutil con fondo gris claro
- **Y** la pestaña "Operadores" se muestra activa como un bloque blanco con texto azul e ícono azul
- **Y** las demás pestañas se muestran con ícono y texto en gris obscuro sobre el fondo gris claro del contenedor
- **Y** las pestañas de módulos aún no disponibles aparecen deshabilitadas con la leyenda `Próximamente`
- **Y** el encabezado de la sección muestra únicamente el título "Operadores" y el botón "Nuevo Operador" a la derecha

### Escenario 5: Encabezado, búsqueda y conteo finales

- **Dado** que el usuario se encuentra en el módulo de Operadores
- **Cuando** observa la barra superior
- **Entonces** la marca `TruckingControl` se muestra con mayor presencia visual y sin el texto "Administración de flotilla"
- **Y** el título de la sección "Operadores" se renderiza con exactamente las clases `text-2xl leading-none font-bold tracking-tight`, sin clases conflictivas ni repetidas
- **Y** el campo de búsqueda muestra únicamente el input a ancho completo con el marcador "Buscar por nombres, apellido paterno o materno...", sin la etiqueta "Buscar"
- **Y** el pie de la tarjeta muestra el conteo en formato `Mostrando X de Y operadores`, sin rangos

### Escenario 6: Distribución equilibrada de la barra superior

- **Dado** que el usuario se encuentra en el módulo de Operadores en una pantalla de escritorio
- **Cuando** observa la barra superior
- **Entonces** la marca `TruckingControl` y el contenedor de módulos mantienen una separación visible sin encimarse
- **Y** el contenedor de módulos se muestra centrado en el espacio disponible entre la marca y el botón de sesión
- **Y** el botón "Cerrar sesión" conserva un margen derecho que lo separa del borde de la ventana

### Escenario 7: Navbar responsive y menú hamburguesa

- **Dado** que el usuario accede al sistema desde un dispositivo móvil (`< md`)
- **Cuando** observa la barra superior
- **Entonces** la barra horizontal de pestañas no se muestra
- **Y** se muestra el botón de menú hamburguesa a la izquierda y la marca `TruckingControl` centrada
- **Cuando** el usuario pulsa el botón hamburguesa
- **Entonces** se despliega un drawer fijo a pantalla completa que cubre todo el contenido inferior
- **Y** el drawer muestra una barra superior con el botón de cierre (`X`) accesible y la marca `TruckingControl` centrada
- **Y** se muestra una lista vertical con las secciones `Operadores`, `Unidades`, `Destinos`, `Bitácora`, `Nómina` y `Estadísticas`
- **Y** la sección activa conserva el estilo de bloque blanco con texto e ícono en azul
- **Y** las secciones inactivas conservan el texto y el ícono en gris obscuro sobre el fondo gris claro
- **Y** al fondo del drawer se muestra el botón `Cerrar sesión`
- **Y** al pulsar la `X` el drawer se cierra y el contenido vuelve a ser visible
- **Y** en pantallas de escritorio (`>= md`) el header mantiene su estructura intacta

### Escenario 8: Cuerpo de la página en móvil

- **Dado** que el usuario se encuentra en el módulo de Operadores desde un dispositivo móvil (`< md`)
- **Cuando** observa el cuerpo de la página
- **Entonces** el título "Operadores" no se muestra
- **Y** el botón "Nuevo Operador" y el input de búsqueda se muestran en columna, cada uno al 100% del ancho con espaciado entre ellos
- **Y** la tabla se muestra dentro de un contenedor con desplazamiento horizontal (`overflow-x-auto`), conservando su altura mínima y estructura
- **Y** en pantallas de escritorio (`>= md`) se mantiene el título a la izquierda, el botón a la derecha y el input de búsqueda a ancho completo

### Escenario 9: Modo oscuro y preferencia del usuario

- **Dado** que el usuario abre la aplicación sin una preferencia manual guardada
- **Cuando** su sistema operativo prefiere el modo oscuro
- **Entonces** la interfaz se muestra en modo oscuro desde el primer renderizado, sin destellos del tema claro
- **Y** si su sistema prefiere el modo claro, la interfaz se muestra en modo claro
- **Cuando** el usuario pulsa el interruptor de tema
- **Entonces** la interfaz alterna entre claro y oscuro con transición de color
- **Y** la elección se guarda en `localStorage` bajo `tc:theme` y prevalece tras recargar o en una sesión posterior
- **Y** el interruptor conserva `aria-label`, tooltip, foco visible y `cursor-pointer`
- **Y** el modo oscuro se aplica en Autenticación, Operadores, Unidades, Destinos, Bitácora, Nómina y Estadísticas, incluyendo tablas, filtros, tarjetas, formularios, modales y paginación
- **Y** la página activa sigue sin fondo azul, la tabla de Bitácora conserva su altura mínima y no se altera ningún dato de Supabase

---

# Módulo 1 - Autenticación

## 1. Descripción

Permite la autenticación sin uso de roles o privilegios, mediante el registro de una cuenta que requiere un usuario y una contraseña para el ingreso a los catálogos disponibles. Esta cuenta persiste en Supabase.

> **Alcance descartado (decisión del cliente):** La integración de correos transaccionales, incluido Resend, queda descartada en esta etapa. No se implementan envíos de correo, verificación por correo, enlaces mágicos ni recuperación de contraseña por correo. La recuperación se mantiene con usuario y nueva contraseña, sin correo, y no se agregan tablas, columnas, claves ni dependencias relacionadas en Supabase.

## 2 Requisitos Funcionales (RF)

- **RF-1.1 (Registro de usuario):** El usuario debe poder registrar una cuenta mediante un usuario y una contraseña (debe ser trátada mediante un hash para que no se guarde en crudo en la base de datos) y mendiante una notificación de ser avisado que fue registrado con exito.
- **RF-1.2 (Ingreso a los catálogoas):** El usuario debe poder acceder a los catálogos disponibles una vez que su usuario y contraseña hayan sido validados.
- **RF-1.3 (Recuperación de contraseña ):** El usuario debe porder recuperar su contraseña en caso de que la haya olvidado. Simplemente con el usuario y solicitando una contraseña nueva.
- **RF-1.4 (Usuario duplicado):** El usuario debe recibir una notificación en caso de que ingrese un usuario ya regristrado.
- **RF-1.5 (Bloqueo de autocompletado en autenticación):** El formulario de inicio de sesión debe declarar `autoComplete="off"` y el campo Usuario debe usar `autoComplete="off"`, mientras que el campo Contraseña debe usar `autoComplete="new-password"` para evitar que el navegador despliegue usuarios o credenciales guardadas previamente. El mismo criterio se aplica al formulario de registro y a ambos pasos de recuperación de contraseña. Se conservan los nombres internos requeridos por React Hook Form y las Server Actions (`usuario`, `contrasena`, etc.), sin usar atributos genéricos como `username` o `email`, y sin agregar campos señuelo. El ajuste no altera la autenticación, las validaciones, la persistencia en Supabase ni el diseño responsive.

## 3. Estructura del Formulario/Tabla `cuentas`

Representa las cuentas registradas en la base de datos.

| Columna      | Tipo de Dato              | Nulable | Clave              | Descripción                                                                                                                                           |
| :----------- | :------------------------ | :------ | :----------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`         | Auto-incrementable / UUID | NO      | PK                 | Identificador único autogenerado por PostgreSQL (`gen_random_uuid()`).                                                                                |
| `usuario`    | `text`                    | NO      | UNIQUE/Obligatorio | El nombre(s) de usuario debe ser normalizado a minúsculas con posibilidad de usar numeros y sin caracteres especiales, con un minímo de 6 carácteres. |
| `contraseña` | `text`                    | NO      | Obligatorio        | La contraseña de usuario debe ser normalizada a minúsculas con posibilidad de usar numeros y caracteres especiales y con un minímo de 6 carácteres.   |

## 4 Contrato JSON de Ejemplo

```json
{
  "id": "1",
  "usuario": "rogelio",
  "contraseña": "roger123"
}
```

## 5. Reglas de Validación y Negocio (RN)

- **RN-1.1 (Caracteres Permitidos):**
  - El campo usuario es de texto y únicamente aceptan letras de la `A` a la `Z` (mayúsculas y minúsculas), letras con acentos y números.
  - No se permiten caracteres especiales.
  - El campo contraseña es de tipo texto y únicamente aceptan letras de la `A` a la `Z` (mayúsculas y minúsculas), letras con acentos, números y caracteres especiales.
  - Cada campo debe tener 6 caracteres como mińimo.
- **RN-1.2 (Campos Obligatorios):**
  - Ninguno de los dos campos del formulario (`usuario`, `contraseña`) puede estar vacío.
- **RN-1.3 (Limpieza de Espacios):**
  - Se deben eliminar automáticamente los espacios en blanco al inicio y al final de cada campo (`trim`) antes de procesar o guardar.
- **RN-1.4 (Normalización en Base de Datos):**
  - Al hacer clic en el botón de registrar/guardar, toda la información ingresada debe convertirse y almacenarse **en minúsculas** en la base de datos de Supabase.
- **RN-1.5 (Autocompletado restringido):**
  - Los formularios de login, registro y recuperación declaran `autoComplete="off"`.
  - Los campos de usuario usan `autoComplete="off"` y los campos de contraseña usan `autoComplete="new-password"`.
  - No se usan los identificadores genéricos `username` o `email` en los campos; se mantienen los nombres internos de React Hook Form.
  - Esta configuración es solo de interfaz y no modifica el contrato de autenticación ni los datos almacenados.

## 6 Criterios de Aceptación (BDD / Gherkin)

### Escenario 1: Registro exitoso de una cuenta

- **Dado** que el usuario se encuentra en la sección de Registro de cuenta y el formulario está limpio
- **Cuando** ingresa "rogelio" en el campo Usuario
- **Y** ingresa "rogelio123" en el campo Contraseña
- **Y** presiona el botón "Registrar"
- **Entonces** el sistema elimina los espacios al inicio y final, además de hashear la contraseña para guardarla en la base de datos
- **Y** convierte el texto a minúsculas ("rogelio", "rogelio123")
- **Y** guarda el registro en Supabase
- **Y** notifiacamos al usuario el registro exitoso

### Escenario 2: Intentar registrar con campos vacíos

- **Dado** que el usuario deja uno o más campos obligatorios vacíos
- **Cuando** presiona el botón "Registrar"
- **Entonces** el sistema no permite el envío
- **Y** muestra un mensaje indicando que los campos son obligatorios

### Escenario 3: Intentar registrar con menos de 6 caracteres

- **Dado** que el usuario se encuentra en la sección de Registro de cuenta y el formulario está limpio
- **Cuando** ingresa "rog" en el campo Usuario
- **Y** ingresa "rog12" en el campo Contraseña
- **Y** presiona el botón "Registrar"
- **Entonces** el sistema no permite el envío
- **Y** muestra un mensaje indicando que deben ser 6 caracteres en ambos campos

### Escenario 4: Acceso exitoso de una cuenta

- **Dado** que el usuario se encuentra en la sección de Inicio de sesion y el formulario está limpio
- **Cuando** ingresa "rogelio" en el campo Usuario
- **Y** ingresa "rogelio123" en el campo Contraseña
- **Y** presiona el botón "Ingresar"
- **Entonces** el sistema elimina los espacios al inicio y final, además de validar la contraseña mediante el hash
- **Y** si todos los datos son correctos
- **Entonces** se da acceso al catálogo del sistema

### Escenario 5: Sin sugerencias de credenciales previas

- **Dado** que el usuario abrió el formulario de inicio de sesión después de haber iniciado sesión antes en el mismo navegador
- **Cuando** enfoca el campo Usuario
- **Entonces** el navegador no despliega la lista de usuarios o credenciales guardadas previamente
- **Y** el formulario declara `autoComplete="off"`, el campo Usuario usa `autoComplete="off"` y el campo Contraseña usa `autoComplete="new-password"`
- **Y** los formularios de registro y recuperación aplican el mismo criterio
- **Y** la autenticación con Supabase, las validaciones y el diseño responsive siguen funcionando sin cambios

---

# Módulo 2 - Operadores

## 1. Descripción

Permite la gestión (alta, consulta, edición y eliminación) de los operadores de la flotilla. El borrado es físico y definitivo.

## 2. Requisitos Funcionales (RF)

- **RF-2.1 (CRUD de Operadores):** El usuario debe poder registrar, listar, editar y eliminar operadores de la flotilla.
- **RF-2.2 (Acciones de Registro):** Cada fila de la tabla debe contar con botones de acción para:
  - **Editar:** Carga los datos del operador en el formulario para su modificación y debe actualizar la tabla con el registro modificado.
  - **Eliminar:** Muestra un modal de confirmación antes de borrar el registro. Al confirmar, ejecuta un `DELETE` real en Supabase, actualiza la tabla removiendo la fila y conserva intactos los viajes históricos de la bitácora.

## 3. Estructura del Formulario/Tabla (`operadores`)

| Campo              | Tipo de Dato              | Generación / Requisito | Descripción                      |
| :----------------- | :------------------------ | :--------------------- | :------------------------------- |
| `id`               | Auto-incrementable / UUID | Automático             | Identificador único del registro |
| `nombre`           | Texto                     | Obligatorio            | Nombre(s) del operador           |
| `apellido_paterno` | Texto                     | Obligatorio            | Apellido paterno                 |
| `apellido_materno` | Texto                     | Obligatorio            | Apellido materno                 |

## 4 Contrato JSON de Ejemplo

```json
{
  "id": "1",
  "nombre": "rogelio",
  "apellido_paterno": "chavez",
  "apellido_materno": "lopez"
}
```

## 5 Reglas de Validación y Negocio (RN)

- **RN-2.1 (Caracteres Permitidos):**
  -Los campos de texto únicamente aceptan letras de la `A` a la `Z` (mayúsculas y minúsculas) y letras con acentos.
  - No se permiten números ni caracteres especiales.
- **RN-2.2 (Campos Obligatorios):**
  -Ninguno de los tres campos del formulario (`nombre`, `apellido_paterno`, `apellido_materno`) puede estar vacío.
- **RN-2.3 (Limpieza de Espacios):**
  - Se deben eliminar automáticamente los espacios en blanco al inicio y al final de cada campo (`trim`) antes de procesar o guardar.
- **RN-2.4 (Normalización en Base de Datos):**
  - Al hacer clic en el botón de registrar/guardar, toda la información ingresada debe convertirse y almacenarse **en minúsculas** en la base de datos de Supabase.
- **RN-2.5 (Borrado físico):**
  - No existe campo de estatus ni baja lógica para operadores.
  - El botón "Eliminar" ejecuta un `DELETE` real en la tabla `operadores`, previa confirmación en un modal.
  - Los viajes históricos permanecen intactos porque la bitácora guarda un snapshot del operador y no depende de la fila del catálogo.

## 6 Criterios de Aceptación (BDD / Gherkin)

### Escenario 1: Registro exitoso de un operador

- **Dado** que el usuario se encuentra en la sección de Operadores y el formulario está limpio
- **Cuando** ingresa " rogelio " en el campo Nombre(s)
- **Y** ingresa "chavez" en el campo Apellido Paterno
- **Y** ingresa "lopez" en el campo Apellido Materno
- **Y** presiona el botón "Registrar"
- **Entonces** el sistema elimina los espacios al inicio y final
- **Y** convierte el texto a minúsculas ("rogelio", "chavez", "lopez")
- **Y** guarda el registro en Supabase
- **Y** actualiza la tabla mostrando el nuevo operador y notifica al usuario que el registro fue exitoso

### Escenario 2: Intentar registrar con campos vacíos

- **Dado** que el usuario deja uno o más campos obligatorios vacíos
- **Cuando** presiona el botón "Registrar"
- **Entonces** el sistema no permite el envío
- **Y** muestra un mensaje indicando que los campos son obligatorios

### Escenario 3: Edición de un operador

- **Dado** que el usuario visualiza la tabla de operadores
- **Cuando** hace clic en el ícono de "Editar" en una fila
- **Entonces** el formulario se carga con los datos actuales del operador
- **Y cuando** modifica la información y presiona "Guardar"
- **Entonces** el sistema valida y normaliza los nuevos datos
- **Y** actualiza el registro en la base de datos y en la tabla

### Escenario 4: Confirmación y eliminación de registro

- **Dado** que el usuario visualiza la tabla de operadores
- **Cuando** hace clic en el ícono de "Eliminar" en una fila
- **Entonces** el sistema despliega un modal pidiendo confirmación
- **Y cuando** el usuario confirma la eliminación
- **Entonces** el sistema ejecuta un `DELETE` real del registro en Supabase
- **Y** actualiza la tabla removiendo la fila correspondiente
- **Y** los viajes históricos de la bitácora permanecen intactos

---

# Módulo 3 - Unidades

## 1. Descripción

Permite la gestión (alta, consulta, edición y eliminación) de las unidades registradas en la flotilla.

## 2. Requisitos Funcionales (RF)

- **RF-3.1 (CRUD de Unidades):** El usuario debe poder registrar, listar, editar y eliminar unidades de la flotilla.
- **RF-3.2 (Acciones de Registro):** Cada fila de la tabla debe contar con botones de acción para:
  - **Editar:** Carga los datos de la unidad en el formulario para su modificación y debe actualizar la tabla con el registro modificado.
  - **Eliminar:** Muestra un modal de confirmación antes de borrar el registro y una vez eliminado debe actualizar la tabla con el registro eliminado.

## 3. Estructura del Formulario/Tabla (`unidades`)

| Campo      | Tipo de Dato              | Generación / Requisito      | Descripción                              |
| :--------- | :------------------------ | :-------------------------- | :--------------------------------------- |
| `id`       | Auto-incrementable / UUID | Automático                  | Identificador único del registro         |
| `placas`   | Texto alfanumérico        | Obligatorio / Único         | Placas de identificación de la unidad    |
| `marca`    | Text                      | Obligatorio                 | Marca de la unidad                       |
| `modelo`   | Numérico                  | Obligatorio                 | Año del modelo de la unidad              |
| `no_motor` | Texto alfanumérico        | Obligatorio                 | Número de motor de la unidad             |
| `niv`      | Texto alfanumérico        | Obligatorio (17 caracteres) | Número de Identificación Vehicular (VIN) |

- _NOTA_: El campo marca en la interfaz debe tener pre-cargadas las siguiente opciones: Freightliner, International, Chevrolet.

## 4 Contrato JSON de Ejemplo

```JSON
{
"id": "1",
"placas": "839de1",
"marca": "International",
"modelo": 2021,
"no_motor": "accsscscsc2f323f3",
"niv": "vvsssdvsvdsvw43v3"
}
```

## 5. Reglas de Validación y Negocio (RN)

- **RN-3.1 (Tipos de Datos):**
  - El formulario debe permitir ingresar información estrictamente de acuerdo con el tipo de dato definido para cada campo (alfanumérico, selección, numérico).
- **RN-3.2 (Longitud del NIV):**
  - El campo NIV debe validar de manera estricta que se ingresen exactamente 17 caracteres.
- **RN-3.3 (Campos Obligatorios y Espacios):**
  - Ninguno de los campos puede estar vacío.
  - Se deben eliminar automáticamente los espacios al inicio y al final de los textos (`trim`).
- **RN-3.4 (Placas Únicas):**
  - Validar que no se agreguen placas duplicadas o previamente registradas, tanto al momento de dar de alta como al editar un registro.
- **RN-3.5 (Normalización en Base de Datos):**
  - Al hacer clic en el botón de registrar o guardar, toda la información ingresada debe convertirse y almacenarse **en minúsculas** en la base de datos de Supabase.

## 6. Interfaz y comportamiento responsive

La sección Unidades hereda estrictamente la plantilla maestra definida en las reglas UI-19 a UI-29 y en el Módulo 2 (Operadores):

- **Controles superiores:** el título `Unidades` se oculta en pantallas menores a `md`. El botón principal `Nueva Unidad` y el campo de búsqueda se apilan en columna al 100% del ancho con espaciado uniforme; desde `md` el título queda a la izquierda y el botón a la derecha.
- **Búsqueda:** input de búsqueda sin etiqueta flotante, a ancho completo, con el marcador de posición `Buscar por placas, marca, modelo, no. motor o NIV...`.
- **Tabla:** columnas `N°`, `Placas`, `Marca`, `Modelo`, `No. Motor`, `NIV` y `Acciones`. Se muestra dentro de un contenedor con desplazamiento horizontal (`overflow-x-auto`), alto mínimo estable de `220px` y un máximo de 5 registros por página. Los identificadores largos (`Placas`, `No. Motor` y `NIV`) se muestran completos, sin partirse ni truncarse, y la tabla se expande horizontalmente cuando el ancho no alcanza. La paginación inferior usa números limpios y el conteo `Mostrando X de Y`.
- **Acciones de fila:** se conserva la plantilla de Operadores: íconos de editar (azul) y eliminar (rojo) con tooltip, hover tenue y `cursor-pointer`.
- **Formulario:** diálogo con los campos Placas, Marca (Freightliner, International, Chevrolet), Modelo, No. Motor y NIV. Todos los textos se normalizan con `trim` y minúsculas; el NIV se limita a 17 caracteres.
- **Eliminación:** el modal advierte que la unidad se elimina permanentemente del catálogo y que los viajes históricos de la bitácora se conservan mediante el snapshot de sus placas.
- **Sincronización:** altas, ediciones y eliminaciones se reflejan en tiempo real mediante `useRealtimeCollection` sobre la tabla `unidades`.

## 7. Criterios de Aceptación (BDD / Gherkin)

### Escenario 1: Registro exitoso de una unidad

- **Dado** que el usuario se encuentra en la sección de Unidades y el formulario está limpio
- **Cuando** ingresa una placa alfanumérica única, selecciona una marca, ingresa un modelo numérico, número de motor y un NIV de exactamente 17 caracteres
- **Y** presiona el botón "Registrar"
- **Entonces** el sistema valida que no existan placas duplicadas
- **Y** elimina espacios sobrantes al inicio y final del dato ingresado y normaliza los textos a minúsculas
- **Y** guarda el registro en Supabase
- **Y** actualiza la tabla mostrando la nueva unidad y notifica al usuario que el registro fue exitoso

### Escenario 2: Intento de registro con placa duplicada o NIV inválido

- **Dado** que el usuario ingresa una placa que ya se encuentra registrada en el sistema
- **Cuando** intenta presionar el botón "Registrar"
- **Entonces** el sistema bloquea el registro
- **Y** muestra un mensaje de error indicando la duplicidad de la placa

### Escenario 3: Edición de una unidad

- **Dado** que el usuario visualiza la tabla de unidades
- **Cuando** hace clic en el ícono de "Editar" en una fila
- **Entonces** el formulario se carga con los datos de dicha unidad
- **Y cuando** modifica los datos (asegurando no repetir placas existentes) y presiona "Guardar"
- **Entonces** el sistema valida las reglas de negocio y actualiza el registro en la base de datos y en la tabla

### Escenario 4: Confirmación y eliminación de unidad

- **Dado** que el usuario visualiza la tabla de unidades
- **Cuando** hace clic en el ícono de "Eliminar" en una fila
- **Entonces** el sistema muestra un modal pidiendo confirmación de la eliminación
- **Y** advierte que la unidad se eliminará permanentemente del catálogo
- **Y cuando** el usuario confirma la acción
- **Entonces** el sistema ejecuta un `DELETE` real del registro en Supabase y actualiza la tabla
- **Y** los viajes históricos de la bitácora permanecen intactos gracias al snapshot de las placas de la unidad

---

# Módulo 4 - Destinos

## 1. Descripción

Permite la gestión (alta, consulta, edición y eliminación) de los destinos registrados en la flotilla.

## 2. Requisitos Funcionales (RF)

- **RF-4.1 (CRUD de Destinos):**
  - El usuario debe poder registrar, listar, editar y eliminar destinos mediante un formulario.
- **RF-4.2 (Acciones de Fila):** Cada registro de la tabla debe contar con botones para:
  - **Editar:** Carga los datos del destino en el formulario para su modificación.
  - **Eliminar:** Despliega un modal pidiendo confirmación antes de borrar el registro.

## 3. Estructura del Formulario/Tabla (`destinos`)

| Campo     | Tipo de Dato              | Generación / Requisito | Descripción                              |
| :-------- | :------------------------ | :--------------------- | :--------------------------------------- |
| `id`      | Auto-incrementable / UUID | Automático             | Identificador único del registro         |
| `destino` | Texto                     | Obligatorio / Único    | Nombre del destino                       |
| `km`      | Numérico                  | Obligatorio            | Distancia en kilómetros hacia el destino |

## 4. Contrato JSON de Ejemplo

```JSON
{
"id": "1",
"destino": "seco",
"km": 100
}

```

## 5. Reglas de Validación y Negocio (RN)

- **RN-4.1 (Tipos de Datos Permitidos):**
  - El campo `destino` únicamente acepta letras de la `A` a la `Z` (mayúsculas y minúsculas), acentos y espacios simples entre palabras; no acepta caracteres especiales ni números.
  - El campo `km` únicamente acepta valores numéricos mayores que cero.
- **RN-4.2 (Campos Obligatorios):**
  - Ninguno de los dos campos (`destino`, `km`) puede estar vacío.
- **RN-4.3 (Limpieza de Espacios):**
  - Se deben eliminar automáticamente los espacios en blanco al inicio y al final del texto (`trim`) en los campos.
- **RN-4.4 (Destinos Unicos):**
  - Validar que no se agreguen destinos duplicados o previamente registrados, tanto al momento de dar de alta como al editar un registro.
- **RN-4.5 (Normalización en Base de Datos):**
  - Al hacer clic en el botón de registrar o guardar, la información del texto ingresado debe convertirse y almacenarse **en minúsculas** en la base de datos de Supabase.

## 6. Interfaz y comportamiento responsive

La sección Destinos hereda estrictamente la plantilla maestra definida en las reglas UI-19 a UI-29 y en el Módulo 2 (Operadores):

- **Controles superiores:** el título `Destinos` se oculta en pantallas menores a `md`. El botón principal `Nuevo Destino` y el campo de búsqueda se apilan en columna al 100% del ancho con espaciado uniforme; desde `md` el título queda a la izquierda y el botón a la derecha.
- **Búsqueda:** input sin etiqueta flotante, a ancho completo, con el marcador de posición `Buscar por destino o kilómetros...`.
- **Tabla:** columnas `N°`, `Destino`, `Km` y `Acciones`. Se muestra dentro de un contenedor con desplazamiento horizontal (`overflow-x-auto`), alto mínimo estable de `220px` y un máximo de 5 registros por página. La paginación inferior usa números limpios y el conteo `Mostrando X de Y`.
- **Acciones de fila:** se conserva la plantilla de Operadores: íconos de editar (azul) y eliminar (rojo) con tooltip, hover tenue y `cursor-pointer`.
- **Formulario:** diálogo con los campos Destino y Km. El destino se normaliza con `trim` y minúsculas, y admite letras, acentos y espacios simples entre palabras; los kilómetros deben ser mayores que cero.
- **Columna derivada:** `requiere_tiros` existe en la base de datos como columna generada para la futura Bitácora, pero no se muestra en la tabla de Destinos.
- **Eliminación:** el modal advierte que el destino se elimina permanentemente del catálogo y que los viajes históricos de la bitácora se conservan mediante el snapshot del destino y los tiros capturados.
- **Sincronización:** altas, ediciones y eliminaciones se reflejan en tiempo real mediante `useRealtimeCollection` sobre la tabla `destinos`.

## 7. Criterios de Aceptación (BDD / Gherkin)

### Escenario 1: Registro exitoso de un destino

- **Dado** que el usuario se encuentra en la sección de Destinos y el formulario está limpio
- **Cuando** ingresa " Seco " en el campo Destino
- **Y** ingresa "100" en el campo Km
- **Y** presiona el botón "Registrar"
- **Entonces** el sistema valida que no sea un destino duplicado
- **Y** elimina espacios sobrantes al inicio y final del nombre
- **Y** convierte el texto a minúsculas ("seco")
- **Y** guarda el registro en Supabase
- **Y** actualiza la tabla mostrando el nuevo destino y notifica al usuario que el registro fue exitoso

### Escenario 2: Intento de registro con destino duplicado o campos vacíos

- **Dado** que el usuario ingresa un nombre de destino que ya existe en la base de datos o deja algún campo vacío
- **Cuando** intenta presionar el botón "Registrar"
- **Entonces** el sistema no permite el envío
- **Y** muestra un mensaje de error indicando la restricción correspondiente

### Escenario 3: Edición de un destino

- **Dado** que el usuario visualiza la tabla de destinos
- **Cuando** hace clic en el ícono de "Editar" en una fila
- **Entonces** el formulario se carga automáticamente con los datos actuales del destino seleccionado
- **Y cuando** modifica los datos (asegurando no duplicar un destino existente) y presiona "Guardar"
- **Entonces** el sistema valida y normaliza la información
- **Y** actualiza el registro en la base de datos y en la tabla

### Escenario 4: Confirmación y eliminación de destino

- **Dado** que el usuario visualiza la tabla de destinos
- **Cuando** hace clic en el ícono de "Eliminar" en una fila
- **Entonces** el sistema despliega un modal pidiendo confirmación para la eliminación
- **Y** advierte que el destino se eliminará permanentemente del catálogo
- **Y cuando** el usuario confirma la acción
- **Entonces** el sistema ejecuta un `DELETE` real del registro en Supabase
- **Y** actualiza la tabla removiendo la fila correspondiente
- **Y** los viajes históricos de la bitácora permanecen intactos gracias al snapshot del destino y de los tiros capturados

---

# Módulo 5 - Bitácora de viajes

## 1. Descripción

Permite la gestión (alta, consulta, edición y eliminación) de los viajes realizados en la flotilla, vinculando la información registrada previamente en las secciones de Operadores, Unidades y Destinos mediante snapshots históricos.

## 2. Requisitos Funcionales (RF)

- **RF-5.1 (CRUD de Bitácora de Viajes):**
  - El usuario debe poder registrar, consultar, editar y eliminar viajes mediante un formulario interactivo y una tabla de registros.
- **RF-5.2 (Precarga de Datos Referenciados):**
  - Los select del formulario para Operador, Unidad y Destino deben alimentarse dinámicamente de las secciones correspondientes:
  - **Operador:** Muestra primer nombre y primer apellido de los operadores registrados.
  - **Unidad:** Muestra las placas registradas en la sección Unidades.
  - **Destino:** Muestra los destinos registrados en la sección Destinos.
- **RF-5.3 (Acciones de la Tabla):**
  - Cada fila debe incluir botones para:
  - **Editar:** Carga los datos del viaje seleccionado en el formulario para su modificación.
  - **Eliminar:** Muestra un modal de confirmación antes de borrar el registro.
- **RF-5.4 (Filtros de Bitácora):**
  - El usuario debe poder filtrar los viajes por **rango de fechas** (`Fecha inicio` y `Fecha fin`), **operador** y **unidad**.
  - El rango es inclusivo: `fecha >= Fecha inicio` y `fecha <= Fecha fin`. Se puede usar solo `Fecha inicio`, solo `Fecha fin` o ambos límites.
  - Las opciones de operador y unidad se construyen con los valores únicos presentes en los viajes cargados de la bitácora, incluidos los snapshots históricos de catálogos eliminados.
  - El filtrado se aplica de inmediato al cambiar cualquier criterio y regresa automáticamente a la página 1.
  - El botón `Limpiar filtros` restablece las dos fechas, el operador y la unidad, y regresa a la página 1.
  - Si `Fecha inicio` es posterior a `Fecha fin`, se muestra un aviso y no se aplica el rango de fechas; operador y unidad mantienen su filtro.

## 3. Estructura del Formulario/Tabla (`bitacora_viajes`)

| Campo          | Tipo de Dato              | Generación / Requisito           | Descripción                                                     |
| :------------- | :------------------------ | :------------------------------- | :-------------------------------------------------------------- |
| `id`           | Auto-incrementable / UUID | Automático                       | Identificador único del viaje                                   |
| `fecha`        | Date                      | Obligatorio                      | Fecha en que se realizó el viaje                                |
| `operador_id`  | Text                      | Obligatorio                      | Snapshot histórico del operador (primer nombre y primer apellido); no depende de la tabla `operadores` |
| `unidad_id`    | Text                      | Obligatorio                      | Snapshot histórico de las placas de la unidad; no depende de la tabla `unidades` |
| `destino_id`   | Text                      | Obligatorio                      | Snapshot histórico del nombre del destino; no depende de la tabla `destinos` |
| `numero_tiros` | Numérico                  | Condicional / Oculto por defecto | Requerido solo si el destino contiene la palabra "refrigerado" (sin distinguir mayúsculas ni acentos) |

## 4. Contrato JSON de Ejemplo

```JSON
{
"id": "1",
"fecha": "2026-10-27",
"operador_id": "rogelio_chavez",
"unidad_id": "73bg2m",
"destino_id": "celaya",
"numero_tiros": null
}
```

## 5. Reglas de Validación y Negocio (RN)

- **RN-5.1 (Opción Por Defecto en Listas Desplegables):**
  - Todos los componentes de selección (`select`) de Operador, Unidad y Destino deben mostrar como primera opción estática el texto `"Seleccionar opción"`.
- **RN-5.2 (Campos Obligatorios):**
  - Todos los campos visibles del formulario son obligatorios. El formulario no debe permitir el envío si alguna opción permanece en `"Seleccionar opción"` o si la fecha no ha sido seleccionada.
- **RN-5.3 (Visibilidad Dinámica de Número de Tiros):**
  - El campo `Número de tiros` debe iniciar oculto (`hidden`).
  - Debe mostrarse únicamente cuando el destino seleccionado contenga la palabra `"refrigerado"` en cualquier posición, sin distinguir mayúsculas, minúsculas ni acentos (por ejemplo: `"Celaya Refrigerado"`, `"Refrigerado Tlapa"` o `"Refrigerado C"`).
  - Si se cambia el destino a uno que no contenga `"refrigerado"`, el campo debe volver a ocultarse y limpiar su valor, enviándose como `null`.
- **RN-5.4 (Independencia histórica de los catálogos):**
  - La bitácora guarda snapshots de texto: `operador_id` con `"nombre apellido_paterno"`, `unidad_id` con las placas y `destino_id` con el nombre del destino.
  - No mantiene llaves foráneas hacia `operadores`, `unidades` ni `destinos`.
  - Si cualquiera de esos registros se elimina físicamente del catálogo, los viajes históricos permanecen consultables y se incluyen en nóminas y estadísticas.
- **RN-5.5 (Filtros por rango y paginación):**
  - `Fecha inicio` y `Fecha fin` se comparan de forma inclusiva contra la columna `fecha` (`>=` y `<=` respectivamente), usando el formato `YYYY-MM-DD`.
  - Operador y unidad se comparan por igualdad exacta contra los snapshots `operador_id` y `unidad_id`.
  - Un filtro vacío no restringe resultados. Los filtros activos se combinan con AND.
  - Si `Fecha inicio` es posterior a `Fecha fin`, el rango de fechas se ignora por completo y se muestra una notificación de advertencia; no se invierten las fechas ni se vacía la tabla por ese motivo.
  - El filtrado es local sobre los viajes cargados; no altera datos ni agrega campos en Supabase.
  - Cada cambio de filtro o limpieza regresa a la página 1, mantiene 5 registros por página y conserva la altura mínima de la tabla aunque haya menos de 5 filas.

## 6. Interfaz y comportamiento responsive

La sección Bitácora hereda estrictamente la plantilla maestra definida en las reglas UI-19 a UI-29 y en el Módulo 2 (Operadores):

- **Controles superiores:** el título `Bitácora` se oculta en pantallas menores a `md`. El botón principal `Nuevo Viaje` ocupa el 100% del ancho en móvil; desde `md` el título queda a la izquierda y el botón a la derecha.
- **Filtros:** debajo de los controles superiores se muestra una barra con `Fecha inicio` y `Fecha fin` (selectores de fecha), `Operador` y `Unidad` (selects con `Todos los operadores` y `Todas las unidades` como opción sin restricción), más el botón `Limpiar filtros` con variante `outline`. En móvil se apilan al 100%; desde `md` se alinean horizontalmente con salto de línea si el ancho no alcanza, manteniendo el botón al costado de los filtros. Se conservan los estilos de modo claro/oscuro existentes.
- **Tabla:** columnas `N°`, `Fecha`, `Operador`, `Unidad`, `Destino`, `Tiros` y `Acciones`. Se muestra dentro de un contenedor con desplazamiento horizontal (`overflow-x-auto`), alto mínimo estable de `220px` y un máximo de 5 registros por página. La columna `Tiros` siempre está visible y muestra `—` cuando el viaje no tiene tiros. La paginación inferior usa números limpios y el conteo `Mostrando X de Y`.
- **Orden:** los viajes se muestran por fecha descendente y, en empate, por creación más reciente.
- **Acciones de fila:** se conserva la plantilla de Operadores: íconos de editar (azul) y eliminar (rojo) con tooltip, hover tenue y `cursor-pointer`.
- **Formulario:** diálogo con Fecha, Operador, Unidad, Destino y el campo condicional Número de tiros. Los tres selects muestran `"Seleccionar opción"` como primera opción y se alimentan de los catálogos registrados.
- **Snapshots históricos en edición:** si el operador, la unidad o el destino de un viaje ya no existe en su catálogo, el formulario conserva el valor histórico como opción para no perder el dato.
- **Sincronización:** altas, ediciones y eliminaciones se reflejan en tiempo real mediante `useRealtimeCollection` sobre la tabla `bitacora_viajes`.

## 7. Criterios de Aceptación (BDD / Gherkin)

### Escenario 1: Registro exitoso de un viaje estándar

- **Dado** que el usuario está en la sección de Bitácora de viajes y el formulario está limpio con la opción `"Seleccionar opción"` en las listas desplegables
- **Y** el campo "Número de tiros" se encuentra oculto
- **Cuando** selecciona una Fecha
- **Y** selecciona un Operador válido
- **Y** selecciona una Unidad por su placa
- **Y** selecciona un Destino estándar (por ejemplo: "Celaya")
- **Y** presiona el botón "Registrar"
- **Entonces** el sistema valida que todos los campos requeridos estén completos
- **Y** guarda el viaje en Supabase
- **Y** actualiza la tabla de bitácora mostrando el nuevo registro y notifica al usuario que el registro fue exitoso

### Escenario 2: Registro de viaje con destino refrigerado

- **Dado** que el usuario está completando el formulario de registro de viaje
- **Y** en el campo Destino selecciona uno que contiene la palabra `"refrigerado"` (por ejemplo `"Refrigerado"`, `"Refrigerado C"` o `"Celaya Refrigerado"`)
- **Entonces** el sistema hace visible el campo "Número de tiros"
- **Y cuando** ingresa un valor numérico mayor que cero en dicho campo y presiona "Registrar"
- **Entonces** el sistema guarda el registro incluyendo el número de tiros y actualiza la tabla y notifica al usuario que el registro fue exitoso

### Escenario 3: Intento de registro con campos sin seleccionar

- **Dado** que el usuario no selecciona opción en Operador, Unidad o Destino (permanece en `"Seleccionar opción"`)
- **Cuando** intenta presionar el botón "Registrar"
- **Entonces** el sistema impide el registro
- **Y** muestra un mensaje de validación indicando que todos los campos son obligatorios

### Escenario 4: Edición de un registro de viaje

- **Dado** que el usuario visualiza la tabla de bitácora de viajes
- **Cuando** hace clic en el ícono de "Editar" en una fila de la tabla
- **Entonces** el formulario carga automáticamente todos los datos del viaje seleccionado
- **Y si** el destino contiene la palabra `"refrigerado"`, muestra el campo "Número de tiros" con su valor actual
- **Y cuando** modifica la información deseada y presiona "Guardar"
- **Entonces** el sistema actualiza el registro en Supabase y refleja los cambios en la tabla

### Escenario 5: Confirmación y eliminación de un registro

- **Dado** que el usuario visualiza la tabla de bitácora de viajes
- **Cuando** hace clic en el ícono de "Eliminar" en una fila
- **Entonces** el sistema despliega un modal pidiendo la confirmación de la eliminación
- **Y cuando** el usuario confirma la acción
- **Entonces** el sistema elimina el registro de Supabase
- **Y** actualiza la tabla removiendo la fila correspondiente

### Escenario 6: Filtros por rango de fechas, operador y unidad

- **Dado** que el usuario está en la sección Bitácora con viajes registrados
- **Cuando** selecciona `Fecha inicio`, `Fecha fin`, un operador o una unidad en la barra de filtros
- **Entonces** la tabla muestra únicamente los viajes que cumplen todos los criterios activos
- **Y** el rango de fechas es inclusivo: incluye los viajes con `fecha` igual a `Fecha inicio` y a `Fecha fin`, y también los intermedios
- **Y** funciona con solo `Fecha inicio`, solo `Fecha fin` o con ambos límites
- **Y** regresa automáticamente a la página 1 al cambiar cualquier criterio
- **Y** las opciones de operador y unidad incluyen los valores históricos de la bitácora
- **Cuando** `Fecha inicio` es posterior a `Fecha fin`
- **Entonces** se muestra una notificación de advertencia
- **Y** el rango de fechas no se aplica; operador y unidad conservan su filtro
- **Cuando** pulsa `Limpiar filtros`
- **Entonces** se restablecen las dos fechas, el operador y la unidad
- **Y** la tabla vuelve a mostrar todos los viajes desde la página 1
- **Y** la altura de la tabla se mantiene estable aunque la página tenga menos de 5 registros

---

# Módulo 6 - Nóminas

## 1. Descripción

Permite generar resúmenes o mensajes de nómina basados en un rango de fechas, filtrando los viajes registrados en la sección Bitácora de viajes. La nómina se calcula al momento mediante una función RPC y no se persiste en la base de datos. Incluye los viajes históricos aunque su operador ya no exista en el catálogo, usando los snapshots de la bitácora.

## 2. Requisitos Funcionales (RF)

- **RF-6.1 (Generación de Nómina por Rango de Fechas):**
  - El usuario debe poder ingresar un rango de fechas (Fecha de inicio y Fecha final) mediante un formulario para consultar y filtrar los viajes realizados en dicho periodo.
- **RF-6.2 (Vista Previa en Textarea):**
  - El resultado del filtrado debe mostrarse en un campo de texto (`textarea`) formateado como un mensaje estructurado (ej. desglose por operador, destino y total de viajes en el periodo) optimizado para WhatsApp.
- **RF-6.3 (Acción de Copiado):**
  - El usuario debe contar con un botón o mecanismo (ej. "Copiar al portapapeles") para copiar de forma rápida el texto generado en el `textarea`.
- **RF-6.4 (Cálculo de Tarifas A/B):**
  - Para destinos que contienen la palabra `"refrigerado"` (sin distinguir mayúsculas ni acentos), el reporte debe validar el número de tiros de cada viaje y asignar la tarifa `A` cuando sea menor o igual a 2, o la tarifa `B` cuando sea mayor a 2.
- **RF-6.5 (Actualización en Tiempo Real):**
  - Mientras exista un rango de fechas activo, los cambios en `bitacora_viajes` deben regenerar el texto con un *debounce* local de aproximadamente 500 ms.
- **RF-6.6 (Limpiar Nómina):**
  - El usuario debe contar con un botón `Limpiar nómina`, visible junto a las acciones de Nómina pero deshabilitado mientras no exista una nómina generada.
  - Al generar una nómina correctamente, el botón se habilita automáticamente.
  - Al pulsarlo, se limpian el texto generado, las fechas de inicio y final, el rango activo, los errores de validación y el estado de copiado, regresando la vista al estado inicial y deshabilitando de nuevo el botón.
  - La limpieza es solo en memoria del cliente; no elimina ni modifica datos en Supabase.

## 3. Estructura de Datos y Formulario (Filtro)

| Campo          | Tipo de Dato | Generación / Requisito | Descripción                         |
| :------------- | :----------- | :--------------------- | :---------------------------------- |
| `fecha_inicio` | Date         | Obligatorio            | Fecha de inicio del rango a filtrar |
| `fecha_final`  | Date         | Obligatorio            | Fecha final del rango a filtrar     |

## 4. Contrato JSON de Ejemplo (Salida en Textarea)

```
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

## 5. Reglas de Validación y Negocio (RN)

- **RN-6.1 (Campos Obligatorios):**
  - Ninguno de los campos de fecha (`fecha_inicio`, `fecha_final`) puede estar vacío al momento de generar la nómina.
- **RN-6.2 (Estado Inicial del Textarea):**
  - Si el usuario no ha seleccionado un rango de fechas válido, el campo `textarea` debe mostrar por defecto el texto: `"No se ha seleccionado un rango de fechas"`.
- **RN-6.3 (Acción de Copiar):**
  - Al activar la acción de copiado, el contenido actual del `textarea` debe transferirse al portapapeles del dispositivo.
- **RN-6.4 (Formato exacto del texto):**
  - La primera línea siempre es `Buen día, esta es la nómina de la semana`.
  - La segunda línea contiene el rango inclusivo, sin punto final: `Del 10 de octubre del 2026` (mismo día), `Del 10 al 19 de octubre del 2026` (mismo mes), `Del 27 de octubre al 3 de noviembre del 2026` (mismo año) o `Del 28 de diciembre del 2026 al 3 de enero del 2027` (entre años).
  - Los operadores se ordenan alfabéticamente y se muestran con inicial mayúscula por palabra. El nombre y los dos puntos se envuelven entre asteriscos simples para que WhatsApp los muestre en negritas: `*Alejandro Martinez:* 1 Celaya, 1 Explanada`.
  - El resumen del operador cuenta sus viajes por destino. Los destinos que contienen `"refrigerado"` se agrupan como `1 Refrigerado` o `N Refrigerados`; los demás se muestran por nombre. Los grupos se ordenan por cantidad descendente y, en empate, alfabéticamente.
  - Los detalles se agrupan por día de la semana en orden `Domingo`, `Lunes`, `Martes`, `Miércoles`, `Jueves`, `Viernes`, `Sábado`; dentro del mismo día se ordenan por fecha ascendente y se repite la línea por cada viaje idéntico.
  - Para viajes a destinos que contienen `"refrigerado"`: `- Martes 2 tiros / Tarifa A` o `- Jueves 3 tiros / Tarifa B`. La tarifa es `A` para 1 o 2 tiros y `B` para 3 o más. Si el destino es exactamente `Refrigerado C`, se añade el sufijo ` - C`.
  - Para viajes a destinos normales: `- Lunes Celaya`.
  - La última línea es `Total de viajes: N`, contando todos los viajes del periodo.
- **RN-6.5 (Rango válido):**
  - Si `fecha_final` es anterior a `fecha_inicio`, el sistema impide generar el reporte y muestra únicamente una notificación/alerta. No debe mostrarse un mensaje de error en texto rojo debajo del input `Fecha final`.
- **RN-6.6 (Rango sin viajes):**
  - Si el rango es válido pero no hay viajes, se muestra el encabezado con el periodo y `Total de viajes: 0`, sin bloques de operadores.
- **RN-6.7 (Snapshots históricos):**
  - Se incluyen los viajes históricos cuyo operador ya no exista en el catálogo, usando el snapshot de texto de `bitacora_viajes`.
- **RN-6.8 (Actualización en tiempo real):**
  - Mientras exista un rango activo, los cambios en `bitacora_viajes` regeneran la nómina con un *debounce* local de 500 ms.
- **RN-6.9 (Copiado y respaldo):**
  - El copiado usa la Clipboard API cuando está disponible. Si no está disponible o falla, se usa un `textarea` temporal con `document.execCommand("copy")`. La interfaz confirma visualmente el copiado. El texto copiado conserva el formato exacto, incluidos los asteriscos de negritas del operador.
- **RN-6.10 (Estado y alcance de Limpiar nómina):**
  - El botón `Limpiar nómina` permanece deshabilitado hasta que una generación válida deja un rango activo.
  - La limpieza reinicia las fechas, el texto a `"No se ha seleccionado un rango de fechas"`, el rango activo, los errores de validación y el estado `Copiado`.
  - La limpieza invalida cualquier solicitud de regeneración en curso para que no vuelva a poblar la vista después de limpiar.
  - No se persiste ni se borra información en Supabase; el módulo sigue sin persistencia.

## 6. Interfaz y comportamiento responsive

La sección Nóminas hereda la plantilla maestra de los módulos anteriores:

- **Título:** `Nóminas` se oculta en pantallas menores a `md`.
- **Controles superiores:** las fechas de inicio y final, el botón `Generar nómina`, el botón `Limpiar nómina` y el botón `Copiar` se apilan en columna al 100% del ancho en móvil; desde `md` se alinean horizontalmente a la derecha y pueden pasar a otra línea si el ancho no alcanza. `Limpiar nómina` se ubica antes de `Copiar` y usa el mismo estilo secundario con borde.
- **Etiquetas de fechas:** `Fecha de inicio` y `Fecha final` se muestran sin asteriscos y con tipografía en seminegrita (`font-semibold`).
- **Panel:** una tarjeta limpia contiene el formulario y la vista previa; los botones usan el mismo estilo sólido principal de los catálogos.
- **Vista previa:** `textarea` de solo lectura con alto inicial responsive de `45vh`, mínimo de `255px` y máximo de `450px`, sin redimensionado manual. El scroll interno aparece únicamente cuando el texto generado excede ese alto.
- **Copiado:** el botón `Copiar` permanece deshabilitado hasta que se genere un reporte con un rango válido; al copiar muestra `Copiado` y una notificación de éxito.
- **Limpiar nómina:** visible junto a `Generar nómina` y `Copiar`, con estilo `outline` y deshabilitado hasta que exista una nómina generada. Al limpiar, la vista regresa al estado inicial con el texto por defecto y las fechas vacías.

## 7. Criterios de Aceptación (BDD / Gherkin)

### Escenario 1: Estado por defecto sin rango de fechas seleccionado

- **Dado** que el usuario ingresa a la sección de Nóminas y aún no ha seleccionado un rango de fechas
- **Entonces** el campo `textarea` muestra el texto por defecto: `"No se ha seleccionado un rango de fechas"`

### Escenario 2: Generación exitosa de nómina por rango de fechas

- **Dado** que el usuario se encuentra en la sección de Nóminas
- **Cuando** selecciona una Fecha de inicio y una Fecha final válidas
- **Y** el sistema procesa los registros de la Bitácora de viajes que coinciden con el periodo
- **Entonces** el sistema genera y muestra en el `textarea` el mensaje estructurado con el desglose de operadores, destinos y el total de viajes correspondientes
- **Y** habilita la opción de copiar el texto al portapapeles

### Escenario 3: Intento de generar nómina con campos de fecha vacíos

- **Dado** que el usuario deja vacía alguna de las fechas del formulario
- **Cuando** intenta generar el reporte de nómina
- **Entonces** el sistema impide la generación y muestra un aviso de validación indicando que los campos son obligatorios

### Escenario 4: Copiar el texto de la nómina generada

- **Dado** que el `textarea` muestra un resumen de nómina generado correctamente a partir de un rango de fechas
- **Cuando** el usuario hace clic en el botón de copiar (ej. "Copiar al portapapeles")
- **Entonces** el contenido del mensaje se copia exitosamente al portapapeles del usuario para su uso en WhatsApp

### Escenario 5: Viaje a destino refrigerado con tarifa

- **Dado** que el periodo contiene viajes a destinos que incluyen la palabra `"refrigerado"`
- **Cuando** el sistema genera la nómina
- **Entonces** cada viaje refrigerado muestra su número de tiros y la tarifa `A` (1 o 2 tiros) o `B` (3 o más)
- **Y** si el destino es exactamente `Refrigerado C`, el detalle termina con ` - C`

### Escenario 6: Rango válido sin viajes

- **Dado** que el usuario selecciona un rango de fechas válido
- **Y** no existen viajes en ese periodo
- **Cuando** genera la nómina
- **Entonces** el `textarea` muestra el encabezado del periodo y `Total de viajes: 0`

### Escenario 7: Fechas invertidas

- **Dado** que el usuario selecciona una fecha final anterior a la fecha de inicio
- **Cuando** intenta generar la nómina
- **Entonces** el sistema impide la generación y muestra únicamente una notificación/alerta
- **Y** no muestra un mensaje de error en texto rojo debajo del input `Fecha final`

### Escenario 8: Limpiar nómina generada

- **Dado** que el usuario generó una nómina con un rango válido
- **Cuando** pulsa `Limpiar nómina`
- **Entonces** se vacían las fechas de inicio y final
- **Y** el `textarea` vuelve a mostrar `"No se ha seleccionado un rango de fechas"`
- **Y** desaparecen los resultados y el estado de copiado
- **Y** el botón `Limpiar nómina` vuelve a quedar deshabilitado
- **Y** al cambiar de sección y regresar a Nómina no reaparece la nómina anterior

---

# Módulo 7 - Estadísticas

## 1. Descripción

Permite visualizar las estadísticas generales y métricas consolidadas de cada sección del sistema mediante tarjetas de resumen y tablas analíticas detalladas. Los indicadores se calculan dinámicamente al momento mediante una función RPC; no existe tabla de snapshot ni se persisten resúmenes estáticos. Además de los desgloses de viajes, incluye dos tablas de kilómetros recorridos (por operador y por unidad) calculadas a partir de `destinos.km`, con un rango de fechas independiente por tabla. El cliente conserva el último resultado en caché local para acelerar visitas posteriores.

## 2. Requisitos Funcionales (RF)

- **RF-7.1 (Tarjetas de Resumen General):**
  - El sistema debe mostrar tarjetas superiores con los indicadores globales del sistema: Total de Viajes, Destinos, Operadores y Unidades.
- **RF-7.2 (Tablas de Estadísticas Detalladas):**
  - El usuario debe poder consultar tablas desglosadas por categoría:
  - **Viajes por Destino:** Muestra por destino la cantidad de viajes y porcentaje de participación.
  - **Viajes por Operador:** Muestra por operador la cantidad de viajes y porcentaje.
  - **Viajes por Unidad:** Muestra por placas de la unidad la cantidad de viajes y porcentaje.
  - **Viajes por Número de Tiros:** Muestra solo los viajes con tiros (`numero_tiros` no nulo) por clasificación, con cantidad y porcentaje calculado únicamente sobre ese subconjunto.
- **RF-7.3 (Cálculo sin persistencia):**
  - Las estadísticas se calculan al momento a partir de `bitacora_viajes` y los catálogos vigentes. No se crea ni actualiza una tabla de snapshot.
- **RF-7.4 (Caché local):**
  - El resultado se guarda en `localStorage` con una vigencia de 5 minutos. Al volver a la sección se muestra de inmediato el último resultado y, si expiró, se refresca en segundo plano.
- **RF-7.5 (Actualización manual y en tiempo real):**
  - El botón `Actualizar` fuerza el recálculo ignorando la caché. Mientras la sección está abierta, los cambios en la bitácora o en los catálogos invalidan la caché y recalculan con un *debounce* de 500 ms.
- **RF-7.6 (Tablas de Kilómetros Recorridos):**
  - El usuario debe poder consultar dos tablas independientes dentro de una sección propia titulada `Kilómetros recorridos`:
  - **Kilómetros por Operador:** Agrupa todos los viajes históricos por operador y suma los kilómetros redondeados de cada destino realizado.
  - **Kilómetros por Unidad:** Agrupa todos los viajes históricos por unidad y suma los kilómetros redondeados de cada destino realizado.
  - Cada tabla muestra las columnas `#`, `Operador` o `Unidad`, `Viajes` y `Km recorridos`, ordenadas de mayor a menor kilometraje.
  - Los kilómetros se obtienen de `destinos.km`; `bitacora_viajes` no almacena un snapshot de kilómetros. Si el destino ya no existe en el catálogo, sus viajes aportan `0 km`.
  - Incluyen todos los operadores y unidades con viajes en la bitácora, aunque ya no existan en sus catálogos.
  - Cada tabla permite un rango de fechas independiente mediante `Fecha inicio` y `Fecha fin`, además de su propio botón `Limpiar filtros`.
  - Sin fechas seleccionadas, cada tabla abarca el histórico completo. Con un rango activo, la columna `Viajes` y los kilómetros corresponden únicamente a los viajes dentro de ese rango.
  - Las fechas filtran exclusivamente las dos tablas de kilómetros; los KPIs y las cuatro tablas de viajes conservan el histórico completo.

## 3. Estructura de Datos y Métricas (KPI Cards)

| Métrica            | Tipo de Dato | Origen / Cálculo                                     |
| :----------------- | :----------- | :--------------------------------------------------- |
| `total_viajes`     | Numérico     | Conteo total de registros en `bitacora_viajes`       |
| `total_destinos`   | Numérico     | Conteo total de registros en la sección `destinos`   |
| `total_operadores` | Numérico     | Conteo total de registros en la sección `operadores` |
| `total_unidades`   | Numérico     | Conteo total de registros en la sección `unidades`   |

## 4. Contrato JSON de Ejemplo (Estructura analítica)

```json
{
  "kpis": {
    "total_viajes": 1304,
    "total_destinos": 8,
    "total_operadores": 14,
    "total_unidades": 13
  },
  "viajes_por_destino": [
    {
      "etiqueta": "refrigerado",
      "viajes": 613,
      "porcentaje": 47.0
    },
    {
      "etiqueta": "refrigerado c",
      "viajes": 124,
      "porcentaje": 9.5
    }
  ],
  "viajes_por_operador": [],
  "viajes_por_unidad": [],
  "viajes_por_tiros": [
    {
      "etiqueta": "2",
      "viajes": 400,
      "porcentaje": 66.7
    },
    {
      "etiqueta": "3",
      "viajes": 200,
      "porcentaje": 33.3
    }
  ],
  "kilometros_por_operador": [
    {
      "etiqueta": "juan pérez",
      "viajes": 120,
      "km": 18450
    },
    {
      "etiqueta": "maría lópez",
      "viajes": 80,
      "km": 9200
    }
  ],
  "kilometros_por_unidad": [
    {
      "etiqueta": "63av3e",
      "viajes": 95,
      "km": 12870
    },
    {
      "etiqueta": "73bg2m",
      "viajes": 70,
      "km": 8100
    }
  ]
}
```

Las etiquetas se guardan normalizadas en minúsculas y se muestran capitalizadas, excepto las placas de unidad, que se muestran en mayúsculas. `viajes_por_tiros` solo incluye viajes con `numero_tiros` no nulo; los viajes sin tiros no aparecen en esa tabla y no forman parte de su denominador. En `kilometros_por_operador` y `kilometros_por_unidad`, `viajes` cuenta todos los viajes históricos y `km` es la suma de los kilómetros redondeados de cada destino; los destinos eliminados del catálogo aportan `0 km`.

## 5. Reglas de Validación y Negocio (RN)

- **RN-7.1 (Cálculo Automático):** Los contadores y desgloses se calculan dinámicamente mediante la función `fn_estadisticas()` a partir de `bitacora_viajes` y los catálogos vigentes.
- **RN-7.2 (Cálculo de Porcentajes):** Cada categoría muestra el porcentaje proporcional calculado en SQL y formateado con un decimal (ej. `47.0%`). En destinos, operadores y unidades el denominador es el total general de viajes. En número de tiros el denominador es únicamente el total de viajes con tiros. Si el denominador es cero, los porcentajes son `0.0%`.
- **RN-7.3 (Sin persistencia):** No se crea tabla de snapshot ni se guardan resúmenes estáticos en Supabase. La función RPC se ejecuta cada vez que se solicita.
- **RN-7.4 (Independencia histórica):** Los desgloses usan los snapshots de operador, unidad, destino y tiros almacenados en `bitacora_viajes`, por lo que incluyen registros de catálogos eliminados.
- **RN-7.5 (KPIs de catálogos):** `total_destinos`, `total_operadores` y `total_unidades` cuentan los registros vigentes de cada catálogo. `total_viajes` cuenta todos los registros de la bitácora.
- **RN-7.6 (Capitalización visual):** Operadores y destinos se muestran con inicial mayúscula por palabra aunque los snapshots estén en minúsculas. Las placas de unidad se muestran en mayúsculas (ej. `63AV3E`) sin alterar la normalización interna. Los números de tiros se muestran tal cual.
- **RN-7.7 (Caché local):** El último resultado se guarda en `localStorage` bajo la clave versionada `tc:estadisticas:v4`, incluyendo la combinación de fechas de kilómetros utilizada, con vigencia de 5 minutos. Una caché vigente cuyos filtros coinciden se muestra sin recargar; una caché expirada se muestra de inmediato y se refresca en segundo plano. Solo se conserva la última combinación consultada. El botón `Actualizar`, un cambio en Realtime o un error invalidan la caché.
- **RN-7.8 (Carga inicial):** La primera visita sin caché muestra un *skeleton* de carga. Mientras se actualiza con datos ya visibles, el botón `Actualizar` indica el estado de carga sin ocultar la información.
- **RN-7.9 (Realtime):** Con la sección abierta se escuchan `bitacora_viajes`, `operadores`, `unidades` y `destinos` en un solo canal; los eventos se agrupan con *debounce* de 500 ms y se reconecta con backoff.
- **RN-7.10 (Paginación):** Cada tabla muestra 5 filas por página con controles de paginación en cliente. Las filas se alinean arriba y conservan una altura mínima estable de la tabla aunque la página tenga menos de 5 registros; el espacio vacío queda debajo de las filas visibles y el paginador no se desplaza. En las tablas de kilómetros, cambiar o limpiar el rango de fechas de una tabla regresa únicamente esa tabla a la página 1.
- **RN-7.11 (Filtros de fecha en kilómetros):** Las tablas `Kilómetros por operador` y `Kilómetros por unidad` aceptan un rango de fechas independiente sobre `bitacora_viajes.fecha`. El rango es inclusivo (`fecha >= Fecha inicio` y `fecha <= Fecha fin`), se puede usar solo `Fecha inicio`, solo `Fecha fin` o ambos límites, y un límite vacío no restringe resultados. Si en una tabla `Fecha inicio` es posterior a `Fecha fin`, se muestra una notificación de advertencia y se ignora únicamente el rango de esa tabla, sin afectar el rango de la otra. Estos filtros no alteran los KPIs ni las cuatro tablas de viajes, que permanecen históricos.
- **RN-7.12 (Sin gráficas):** La sección muestra únicamente tarjetas de KPIs y tablas analíticas.
- **RN-7.13 (Subconjunto de tiros):** La tabla `Viajes por Número de Tiros` excluye los viajes sin tiros y calcula sus porcentajes sobre el total de viajes con tiros. Los KPIs y las demás tablas siguen usando el total general.
- **RN-7.14 (Placas en mayúsculas):** La tabla `Viajes por Unidad` muestra la placa en mayúsculas solo para presentación; el valor almacenado permanece normalizado en minúsculas.
- **RN-7.15 (Origen de kilómetros):** Los kilómetros se obtienen únicamente de `destinos.km` mediante la coincidencia del nombre normalizado del destino. `bitacora_viajes` no almacena kilómetros.
- **RN-7.16 (Destinos eliminados en kilómetros):** Si un viaje referencia un destino que ya no existe en `destinos`, el viaje cuenta en la columna `viajes` pero aporta `0 km`. El operador o la unidad sigue apareciendo en la tabla.
- **RN-7.17 (Redondeo de kilómetros):** El kilometraje de cada destino se redondea a entero antes de multiplicarse por el número de viajes (ej. `round(110.5)` por `2` viajes = `222 km`). El resultado acumulado es un entero.
- **RN-7.18 (Columnas y orden de kilómetros):** Ambas tablas usan las columnas `#`, `Operador` o `Unidad`, `Viajes` y `Km recorridos`, ordenadas de mayor a menor kilometraje. En caso de empate se ordena alfabéticamente por nombre o placa.
- **RN-7.19 (Formato de kilómetros):** El kilometraje se muestra con separador de miles y la unidad `km` (ej. `1,500 km`). Los operadores se capitalizan y las placas se muestran en mayúsculas.
- **RN-7.20 (Histórico por defecto y catálogos independientes):** Sin fechas seleccionadas, ambas tablas abarcan todo el histórico de `bitacora_viajes` e incluyen operadores y unidades con viajes aunque hayan sido eliminados de sus catálogos. Al activar un rango, la tabla correspondiente se limita a los viajes de ese periodo y la columna `Viajes` cuenta solo esos viajes.

## 6. Interfaz y comportamiento responsive

- **Título:** `Estadísticas` se oculta en pantallas menores a `md`.
- **Botón Actualizar:** ocupa el 100% del ancho en móvil y se alinea a la derecha del título desde `md`.
- **KPIs:** cuadrícula de una columna en móvil, dos en tablet (`sm`) y cuatro en escritorio (`xl`).
- **Tablas:** una columna en móvil y dos en escritorio (`xl`). Las tablas se ajustan al ancho disponible sin desbordamiento horizontal; la columna `#` se oculta en móvil.
- **Sección de kilómetros:** debajo de las cuatro tablas de viajes, con el subtítulo `Kilómetros recorridos` y sus dos tablas en una cuadrícula propia de una columna en móvil y dos en escritorio (`xl`).
- **Filtros de kilómetros:** cada tarjeta de kilómetros incluye su propia fila con `Fecha inicio`, `Fecha fin` y `Limpiar filtros`, con variante `outline`. En móvil los controles se apilan al 100% del ancho; desde `md` se alinean horizontalmente dentro de la tarjeta y permiten salto de línea si el ancho no alcanza. Los filtros son independientes entre las dos tablas y se conservan los estilos de modo claro/oscuro.
- **Estado filtrado:** si una tabla no tiene viajes en su rango, conserva cabecera, altura mínima y paginador, y muestra un mensaje indicando que no hay viajes en el rango seleccionado.
- **Paginación:** máximo 5 registros por página; el número de página activo se muestra solo como texto, sin fondo azul. Cambiar o limpiar el rango de una tabla la regresa a la página 1 sin alterar la página de la otra.
- **Altura estable en todas las tablas:** las filas se alinean arriba y la tabla conserva una altura mínima aunque la página muestre menos de 5 registros; el espacio restante queda debajo de las filas y el paginador mantiene su posición.
- **Estados:** skeleton en la primera carga; tarjeta de error con botón `Reintentar` si falla y no hay datos; los datos en caché se mantienen visibles durante los refrescos.
- **Estilos:** tarjetas limpias, tipografía y botones sólidos consistentes con el resto de la aplicación.

## 7. Criterios de Aceptación (BDD / Gherkin)

### Escenario 1: Visualización correcta de tarjetas de resumen

- **Dado** que el usuario ingresa a la sección de Estadísticas
- **Cuando** el sistema carga la información desde la base de datos
- **Entonces** muestra en la parte superior las tarjetas con los totales globales correspondientes (ej. Total Viajes: X, Destinos: X, Operadores: X, Unidades: X)

### Escenario 2: Visualización y paginación de tablas estadísticas

- **Dado** que el usuario visualiza las tablas analíticas en la sección de Estadísticas
- **Cuando** revisa las tablas de "Viajes por Destino", "Viajes por Operador", "Viajes por Unidad" y "Viajes por Número de Tiros"
- **Entonces** observa el desglose de registros con su respectiva cantidad, porcentaje calculado y controles de paginación funcionales

### Escenario 3: Primera visita sin caché

- **Dado** que el usuario entra a Estadísticas por primera vez
- **Cuando** los datos aún no se han cargado
- **Entonces** se muestra un *skeleton* de carga y, al terminar, los KPIs y tablas

### Escenario 4: Visita con caché vigente

- **Dado** que existe un resultado guardado con menos de 5 minutos de antigüedad
- **Cuando** el usuario entra a Estadísticas
- **Entonces** el último resultado aparece de inmediato sin esperar al servidor

### Escenario 5: Actualización manual

- **Dado** que el usuario está en Estadísticas
- **Cuando** pulsa `Actualizar`
- **Entonces** se ignora la caché, se recalcula la información y se muestra una notificación de éxito

### Escenario 6: Cambios en bitácora o catálogos

- **Dado** que la sección está abierta
- **Cuando** se crea, edita o elimina un viaje, operador, unidad o destino
- **Entonces** tras un *debounce* de 500 ms se invalida la caché y se recalculan los indicadores

### Escenario 7: Registros históricos de catálogos eliminados

- **Dado** que existen viajes de un operador, unidad o destino eliminado del catálogo
- **Cuando** se calculan los desgloses
- **Entonces** esos viajes siguen apareciendo con el snapshot capitalizado de la bitácora

### Escenario 8: Desglose por tiros sin viajes sin tiros

- **Dado** que existen viajes con tiros y viajes sin tiros en la bitácora
- **Cuando** se calcula la tabla `Viajes por Número de Tiros`
- **Entonces** solo aparecen las clasificaciones con tiros
- **Y** los porcentajes se calculan sobre el total de viajes con tiros, no sobre el total general
- **Y** los viajes sin tiros no aparecen ni afectan esa distribución

### Escenario 9: Placas en mayúsculas

- **Dado** que la bitácora guarda las placas normalizadas en minúsculas
- **Cuando** se muestra la tabla `Viajes por Unidad`
- **Entonces** cada placa se presenta en mayúsculas (ej. `63AV3E`)

### Escenario 10: Kilómetros recorridos por operador y unidad

- **Dado** que existen viajes históricos con destinos que tienen kilómetros en el catálogo
- **Cuando** el usuario consulta la sección `Kilómetros recorridos`
- **Entonces** ve dos tablas independientes, una por operador y otra por unidad
- **Y** cada fila muestra sus viajes totales y la suma de kilómetros redondeados de sus destinos
- **Y** las filas se ordenan de mayor a menor kilometraje, con desempate alfabético
- **Y** el kilometraje se muestra con separador de miles y la unidad `km` (ej. `1,500 km`)

### Escenario 11: Destinos eliminados en el cálculo de kilómetros

- **Dado** que un operador o unidad tiene viajes a un destino que ya no existe en `destinos`
- **Cuando** se calculan las tablas de kilómetros
- **Entonces** el operador o la unidad sigue apareciendo con todos sus viajes
- **Y** los viajes a ese destino aportan `0 km` al total

### Escenario 12: Filtro independiente por rango de fechas en kilómetros

- **Dado** que el usuario está en la sección `Kilómetros recorridos`
- **Cuando** selecciona `Fecha inicio` y `Fecha fin` en la tarjeta `Kilómetros por operador`
- **Entonces** solo esa tabla muestra los viajes del periodo inclusivo seleccionado
- **Y** la columna `Viajes` cuenta únicamente los viajes del rango
- **Y** los kilómetros se recalculan solo con esos viajes
- **Y** la tabla `Kilómetros por unidad` conserva su propio rango o su histórico si no tiene fechas
- **Y** los KPIs y las cuatro tablas de viajes permanecen históricos
- **Y** la tabla filtrada regresa a la página 1 al cambiar el rango

### Escenario 13: Rango invertido o vacío en kilómetros

- **Dado** que el usuario establece una `Fecha inicio` posterior a la `Fecha fin` en una tarjeta de kilómetros
- **Cuando** el sistema procesa el filtro
- **Entonces** muestra una notificación de advertencia
- **Y** ignora únicamente el rango de fechas de esa tabla
- **Y** la otra tabla conserva su propio filtro
- **Cuando** el usuario pulsa `Limpiar filtros` en una tarjeta
- **Entonces** se vacían las fechas de esa tabla y vuelve a mostrar su histórico completo desde la página 1
- **Y** la otra tabla no se modifica
