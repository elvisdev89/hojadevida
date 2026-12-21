# Arquitectura

## Visión general

Arquitectura **desacoplada**: el backend (`api/`) expone una API REST JSON y el frontend (`web/`) es un proyecto independiente que la consume. Toda la lógica de negocio vive en la API.

```
[ Cliente: Postman / frontend ] --HTTPS + Bearer token--> [ API Laravel ] ---> [ MySQL ]
                                                                 └-----------> [ Storage (fotos, certificados) ]
```

## Flujo de una petición

```
HTTP request
  → routes/api.php          (prefijo /api/v1)
  → Middleware              (auth:sanctum, throttle)
  → Controller              (coordina, sin lógica compleja)
  → Form Request            (authorize() + rules())
  → Policy                  (¿este usuario puede actuar sobre este registro?)
  → Modelo Eloquent         (persistencia y relaciones)
  → API Resource            (da forma al JSON de salida)
HTTP response (JSON)
```

## Estructura del backend

```
api/app/
├── Enums/                    Valores fijos (IdentificationType, EducationLevel...)
├── Http/
│   ├── Controllers/Api/V1/   Un controlador por recurso
│   ├── Requests/             Validación de entrada
│   └── Resources/            Forma de la salida JSON
├── Models/                   Eloquent
├── Policies/                 Autorización por registro
└── Services/                 Solo cuando la lógica lo justifique (p. ej. generación de PDF)
```

## Estructura del frontend

SPA (*single page application*): una sola página HTML en la que React dibuja y actualiza la interfaz. Los datos los pide a la API.

```
web/
├── index.html          La única página HTML; React se monta en <div id="root">
├── src/
│   ├── main.tsx        Punto de entrada: monta <App /> dentro de <BrowserRouter>
│   ├── App.tsx         Tabla de rutas (<Routes>/<Route>)
│   ├── env.d.ts        Tipos de las variables VITE_* de .env
│   ├── auth/           Autenticación: AuthContext (tipos), AuthProvider (estado, login, logout) y useAuth()
│   ├── components/     Reutilizables: AppLayout (cabecera y menú en barra lateral; en móvil, fila con scroll), ProfilePhoto y campos (TextField, SelectField, TextAreaField, CheckboxField)
│   ├── lib/api.ts      Cliente de la API: URL base, Accept JSON, token Bearer, ApiError
│   ├── lib/queryClient.ts  Configuración de TanStack Query (sin reintentos para 4xx)
│   ├── lib/formErrors.ts   getFieldErrors() (422 por campo) y getErrorMessage() (aviso general)
│   ├── lib/labels.ts   Etiquetas de los enums (las mismas que label() en PHP) y opciones para los <select>
│   ├── lib/dates.ts    formatMonthYear() y formatPeriod() ("Feb 2015 – Present"), formateando en UTC
│   ├── queries/        Hooks de datos por recurso: useProfile(), useEducations(), useCreateEducation()...
│   ├── types/api.ts    Interfaces del JSON que devuelve la API (deben coincidir con los Resources)
│   └── pages/          Un componente por página (CvPage en `/`: vista previa y PDF; LoginPage...)
│       ├── educations/ Una carpeta por sección con lista: EducationsPage (lista), EducationCreatePage,
│       │               EducationEditPage y EducationForm (formulario compartido por crear y editar)
│       ├── workExperiences/  Mismo patrón. Carpetas y archivos en camelCase; las URLs en kebab-case
│       ├── references/ Mismo patrón (el modelo CvReference se llama Reference en el frontend)
│       ├── skills/     Mismo patrón; la lista se agrupa por categoría en el orden de lib/labels.ts
│       ├── courses/    Mismo patrón + CourseCertificate (subir, descargar y quitar el certificado en la edición)
│       └── languages/  UserLanguages*: el id de la URL es el del idioma en el catálogo; la edición toma el dato de la lista
├── public/             Archivos servidos tal cual (favicon)
├── .env                VITE_API_URL (se versiona: las variables VITE_* son públicas)
├── vite.config.ts      Servidor de desarrollo y build
├── tsconfig*.json      TypeScript (strict, activo por defecto desde TS 6)
├── eslint.config.js    Reglas de ESLint (JS, typescript-eslint, React Hooks, no-template-curly-in-string)
├── .prettierrc.json    Estilo de Prettier: 2 espacios, comillas simples, sin punto y coma
└── .nvmrc              Versión de Node (26)
```

| Comando (en `web/`) | Qué hace |
|---|---|
| `npm install` | Instala las dependencias según `package-lock.json` |
| `npm run dev` | Servidor de desarrollo con HMR en `http://localhost:5173` |
| `npm run build` | Verifica los tipos (`tsc -b`) y genera el sitio estático en `dist/` |
| `npm run lint` | ESLint |
| `npm run format` | Prettier: formatea todos los archivos (equivale a `vendor/bin/pint`) |
| `npm run format:check` | Prettier: solo comprueba, sin modificar (equivale a `pint --test`; para la CI) |
| `npm test` | Vitest: ejecuta las pruebas una vez (ver `docs/TESTING.md`) |
| `npm run test:watch` | Vitest en modo vigilancia |
| `npm run preview` | Sirve `dist/` para probar el build |

### Datos del servidor (TanStack Query)

- **Leer:** `useQuery({ queryKey, queryFn })`. La clave (`['profile']`) identifica el dato en el caché, y los componentes que usan la misma clave comparten una sola petición.
- **Escribir:** `useMutation({ mutationFn, onSuccess })`. `isPending`, `isSuccess` y `error` reemplazan el estado manual de los formularios. Si la API devuelve el registro guardado, `onSuccess` lo escribe en el caché con `setQueryData`, sin pedirlo otra vez.
- **Formularios con datos iniciales:** la página espera a la query y solo entonces monta el formulario (`{query.isSuccess && <Form data={query.data} />}`). Así, el `useState` del formulario arranca con los valores correctos, sin copiar datos con `useEffect`.
- **Respuestas sin cuerpo (204):** el caché se actualiza a mano con `setQueryData(key, (old) => ...)`, devolviendo una copia modificada. Así lo hace, por ejemplo, el borrado de la foto con `photo_url: null`.
- **Archivos:** se envían como `FormData` (`multipart/form-data`) con `POST`. `apiRequest` no pone `Content-Type`, para que el navegador agregue el *boundary*. El atributo `accept` del input solo filtra el selector: la validación real (tipo, tamaño, dimensiones) es la de Laravel.
- **`setQueryData` o `invalidateQueries`:** `setQueryData` cuando la respuesta trae exactamente lo que muestra la pantalla (el perfil). `invalidateQueries` cuando la pantalla depende de algo que calcula el servidor: las listas vienen **ordenadas** por la API, así que tras crear, editar o borrar se marca `['educations']` como desactualizado y se vuelve a pedir. Las claves coinciden por prefijo: invalidar `['educations']` también invalida `['educations', 7]`.
- **Dos `onSuccess`:** el del hook (`useMutation`) es lógica de datos y siempre se ejecuta (invalidar el caché). El de la llamada (`mutate(values, { onSuccess })`) es lógica de pantalla (navegar a la lista). Se ejecutan ambos.
- **Fechas:** `new Date('2015-02-01')` es medianoche **UTC**. Formatearla en la zona local (UTC-5) daría "Jan 2015", así que `lib/dates.ts` formatea con `timeZone: 'UTC'`.
- **Descargas protegidas:** un `<a href>` no envía el token Bearer. `apiDownload()` (`lib/api.ts`) pide el archivo con `fetch`, lo lee como **Blob**, crea una URL temporal con `URL.createObjectURL` y hace clic en un `<a download>` invisible. El nombre sale del header `Content-Disposition`, que Laravel expone por CORS (`exposed_headers` en `config/cors.php`). Se usa `useMutation`, porque descargar es una acción y no un dato para el caché.
- **`onSuccess` que devuelve la promesa de `invalidateQueries`:** la mutación sigue en `isPending` hasta que los datos se recargan, así que la interfaz no muestra un estado intermedio desactualizado.
- **`staleTime`:** por defecto es `0`, así que un dato se vuelve a pedir al montar otro componente que lo use o al volver a la pestaña, mostrando mientras tanto lo que hay en caché. El catálogo de idiomas usa `staleTime: Infinity`: se pide una vez por sesión.
- **Varias queries en una página:** la creación de un idioma combina el catálogo y los idiomas del usuario. Está cargando si cualquiera lo está, y las opciones del `<select>` se derivan en cada render, sin estado adicional. Las claves (`['language-catalog']`, `['user-languages']`) no comparten prefijo, para que invalidar una no afecte a la otra.
- **Vista del CV:** `['cv']` (`GET /me/cv`) no se invalida desde las secciones. Con `staleTime: 0` se vuelve a pedir cada vez que se abre "My CV", así que siempre refleja los últimos cambios. El PDF se descarga con `apiDownload`.
- **Logout:** `queryClient.clear()` borra el caché, para que el siguiente usuario no vea los datos del anterior.

### Autenticación en el frontend

`AuthProvider` envuelve la app y expone, con `useAuth()`, el usuario, el estado y las funciones `login()` y `logout()`.

| `status` | Cuándo |
|---|---|
| `loading` | Hay un token en `localStorage` y aún no se sabe si es válido: se consulta `GET /me` |
| `authenticated` | `/me` respondió 200 o el login fue correcto |
| `guest` | Sin token, `/me` respondió 401 (el token se borra), se hizo logout o la sesión expiró |

- **Login y registro:** `POST /auth/login` y `POST /auth/register` devuelven `{ token, user }`; `startSession()` guarda los dos. El registro deja al usuario conectado sin un login adicional. `LoginPage` y `RegisterPage` envuelven `login()` y `register()` en un `useMutation`, como el resto de formularios: `isPending` desactiva el botón y `error` se lee con `getFieldErrors`/`getErrorMessage`.
- **Rutas protegidas:** *layout routes* (sin `path`) que deciden si mostrar la página hija con `<Outlet />`, igual que los grupos de rutas con middleware en Laravel. Mientras `status` es `loading`, las dos muestran "Loading...".

  | Componente | Equivale a | Rutas | Si no se cumple |
  |---|---|---|---|
  | `ProtectedRoute` | `middleware('auth')` | `/` | Invitado → `/login` |
  | `GuestRoute` | `middleware('guest')` | `/login`, `/register` | Conectado → página pedida o `/` |

- **Volver a la página pedida:** `ProtectedRoute` redirige a `/login` con `state={{ from }}` (ruta, query y hash de la página pedida). Tras el login o el registro, `GuestRoute` vuelve a esa ruta con `getRedirectPath()` (`auth/redirect.ts`), que solo acepta rutas de la app (empiezan por `/` y no por `//`) para evitar un *open redirect*; si no hay ruta válida, va a `/`. Es el equivalente de `redirect()->intended()` en Laravel. Se aplica también tras una sesión expirada. Un logout voluntario no se distingue de un acceso sin sesión, así que el siguiente login también vuelve a la última página.
- **Logout:** `POST /auth/logout`. El token local se borra **aunque la petición falle** (por ejemplo, si ya había expirado). El cierre local (token, caché de TanStack Query y usuario) está en `endSession()`.
- **Sesión expirada (401 global):** `send()` de `lib/api.ts` llama a un manejador cuando una petición **que llevaba token** recibe 401 (token vencido o revocado). El `AuthProvider` lo registra con `setUnauthorizedHandler()` al montarse, usando `useEffectEvent` para registrarlo una sola vez: llama a `endSession()` y pone `sessionExpired` en `true`. `ProtectedRoute` redirige a `/login`, que muestra "Your session has expired". Se eligió `api.ts` y no el `onError` global de TanStack Query porque por ahí pasan todas las peticiones (queries, mutaciones, descargas).
- **Errores de los formularios:** un 422 se convierte en `ApiError.errors`, y cada `TextField` muestra el primer mensaje de su campo. Todos los formularios, también login y registro, los leen con `lib/formErrors.ts`, así que el criterio (422 por campo, otros errores en un aviso general, fallo de red) está en un solo lugar. Los formularios usan `noValidate`, así que la validación la hace Laravel. Otros errores (429) se muestran en un aviso general; un fallo de red, como "Could not connect".

## Cuándo usar cada pieza

| Pieza | Responsabilidad |
|---|---|
| Controller | Recibir la petición, delegar y devolver la respuesta |
| Form Request | Validar los datos de entrada |
| Policy | Autorizar acciones sobre un registro concreto |
| Gate | Permisos que no dependen de un modelo |
| Resource | Transformar modelos a JSON |
| Middleware | Reglas que aplican a muchas rutas (autenticación, rate limit) |
| Service | Lógica reutilizable o compleja que no pertenece al modelo |
| Job | Trabajo lento que se ejecuta en segundo plano |
| Event | Avisar que algo ocurrió para que otras partes reaccionen sin acoplarse |

## Decisiones técnicas (ADR resumido)

| # | Decisión | Alternativa descartada | Motivo |
|---|---|---|---|
| 1 | Monorepo (`api/`, `web/`, `docs/`) | Dos repositorios | Un solo desarrollador; CI más simple |
| 2 | Sanctum con **tokens Bearer** | Cookies SPA | Funciona con Postman y con cualquier frontend; sin sesión |
| 3 | Expiración del token en `.env` (`SANCTUM_TOKEN_EXPIRATION`, minutos) | Valor fijo | El desarrollador lo ajusta según el entorno |
| 4 | Pest | PHPUnit puro | Sintaxis más legible; funciona sobre PHPUnit |
| 5 | MySQL para las pruebas | SQLite en memoria | Se prueba el mismo motor que en producción |
| 6 | PHP enums guardados como `string` | `ENUM` de MySQL o tablas catálogo | Cambiar un valor no requiere `ALTER TABLE`; tipado en PHP |
| 7 | Catálogo de idiomas (`languages`) | Texto libre | Evita duplicados ("Inglés" frente a "ingles") |
| 8 | Tablas hijas ligadas a `user_id` | Ligadas a `profile_id` | La autorización es directa (`user_id === auth id`) |
| 9 | Sin patrón Repository | Repository sobre Eloquent | Eloquent ya abstrae la BD; evitar sobreingeniería |
| 10 | dompdf para PDF | Browsershot (Chrome headless) | Solo PHP; despliegue simple |
| 11 | Sin recuperación de contraseña ni verificación de correo (por ahora) | Flujo forgot/reset y verificación | Decisión de alcance; sí hay cambio de contraseña. No se envían correos |
| 12 | Código, rutas y mensajes en inglés | Español | Convención del proyecto |
| 13 | Nombres legibles con un método `label()` (`match`) en cada enum | Archivos de traducción (`lang/`) o `str()->headline()` | Un solo idioma por ahora; `match` falla si falta un *case*. La API sigue devolviendo el valor (`expert`) y el frontend decide cómo mostrarlo |
| 14 | Usuario autenticado con `#[CurrentUser] User $user` | `$request->user()` | Tipo `User` sin `null` (Larastan nivel 8). El método declara solo lo que necesita. Si una ruta olvidara `auth:sanctum`, falla con un error en vez de un `null` silencioso |
| 15 | Orden de cada sección en un *local scope* `ordered()` (`#[Scope]`) | *Global scope* u orden dentro de la relación | Explícito, y definido en un solo lugar para `index`, `GET /me/cv` y el PDF. Un *global scope* ordenaría también los `count()` y las validaciones `unique` sin que se note |
| 16 | Frontend con **React + TypeScript** | Vue, Svelte, Angular; JavaScript | React: el ecosistema más grande y el más demandado. TypeScript: tipos para las respuestas de la API, igual que Larastan en el backend |
| 17 | **Vite** (plantilla `react-ts` de `create-vite`) | Next.js u otros frameworks con servidor | La API ya es el backend; basta un sitio estático (`dist/`) que se puede servir desde cualquier hosting |
| 18 | **ESLint** | Oxlint | El estándar, con más documentación, y reglas de React Hooks y `typescript-eslint`. En un proyecto pequeño, la velocidad de Oxlint no compensa |
| 19 | Token Bearer en **`localStorage`** | Solo en memoria; `sessionStorage` | La sesión sobrevive a las recargas. El riesgo es XSS, mitigado así: React escapa la salida, no se usa `dangerouslySetInnerHTML`, el token expira (24 h) y habrá CSP en producción. Las cookies httpOnly quedan descartadas por la decisión 2 |
| 20 | **React Router** (modo declarativo) | TanStack Router | El más usado y documentado; `<Routes>`/`<Route>` es lo más simple para aprender |
| 21 | **Tailwind CSS** (v4, plugin de Vite) | CSS Modules; librería de componentes (MUI) | Rápido de iterar y muy usado. Solo se genera el CSS de las clases que se usan |
| 22 | Cliente propio sobre `fetch` (`lib/api.ts`) | axios | `fetch` es nativo; un solo archivo concentra los headers, el token y los errores, sin otro paquete |
| 23 | CORS: configuración de Laravel (`*` en `api/*`, sin credenciales), publicada en `config/cors.php` para exponer `Content-Disposition` | Proxy de Vite en desarrollo | Con tokens Bearer no hacen falta cookies ni credenciales. Exponer el header permite que el frontend use el nombre de archivo que decide el backend. En producción se restringirá el origen al dominio del frontend |
| 24 | **Prettier** para el formato del frontend (ESLint solo para errores) | Reglas de estilo en ESLint; sin formateador | Es el equivalente de Pint: el formato deja de ser una decisión manual. No hace falta `eslint-config-prettier`, porque las configuraciones recomendadas de ESLint 10 y `typescript-eslint` ya no traen reglas de formato |
| 25 | **TanStack Query** para los datos del servidor | `useEffect` a mano; SWR | Caché, estados de carga y error, y mutaciones sin repetir código en cada sección. SWR es más limitado para escribir datos |
| 26 | Formularios con **un objeto de estado + `useMutation`** | React Hook Form; `useActionState` | La validación la hace Laravel (422), así que no hace falta validar en el cliente ni otro paquete |
| 27 | Secciones con lista en **rutas separadas** (`/educations`, `/new`, `/:id/edit`) con un formulario compartido | Formulario en la misma página o en un modal | Cada pantalla tiene su URL (se puede recargar y enlazar) y refleja las rutas de la API; las páginas quedan pequeñas |
| 28 | Menú en **barra lateral** (columna desde `md`, fila con scroll en móvil) y `/` como vista del CV | Panel de inicio con tarjetas; menú desplegable | Escala con las secciones sin JavaScript extra (solo clases de Tailwind). La vista del CV es la página principal: muestra el resultado y lleva a cada sección |

## Seguridad

- **IDOR**: cada acción sobre un registro pasa por una Policy.
- **Asignación masiva**: `$fillable`; el `user_id` se asigna desde el usuario autenticado.
- **Rate limiting** en registro y login.
- **Tokens**: expiran y se revocan en el logout.
- **Archivos**: validación de MIME y tamaño; los certificados van en un disco privado y se descargan por un endpoint autorizado.
- **Eliminación de cuenta**: borra registros, archivos y tokens (Ley 1581 de 2012, habeas data).
- **PDF**: escapar siempre con `{{ }}` en Blade y desactivar los recursos remotos en dompdf.
