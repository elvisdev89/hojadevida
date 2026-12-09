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
│   ├── main.tsx        Punto de entrada: monta <App /> en #root
│   └── App.tsx         Componente raíz
├── public/             Archivos servidos tal cual (favicon)
├── vite.config.ts      Servidor de desarrollo y build
├── tsconfig*.json      TypeScript (strict, activo por defecto desde TS 6)
├── eslint.config.js    Reglas de ESLint (JS, typescript-eslint, React Hooks)
└── .nvmrc              Versión de Node (26)
```

| Comando (en `web/`) | Qué hace |
|---|---|
| `npm install` | Instala las dependencias según `package-lock.json` |
| `npm run dev` | Servidor de desarrollo con HMR en `http://localhost:5173` |
| `npm run build` | Verifica los tipos (`tsc -b`) y genera el sitio estático en `dist/` |
| `npm run lint` | ESLint |
| `npm run preview` | Sirve `dist/` para probar el build |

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

## Seguridad

- **IDOR**: cada acción sobre un registro pasa por una Policy.
- **Asignación masiva**: `$fillable`; el `user_id` se asigna desde el usuario autenticado.
- **Rate limiting** en registro y login.
- **Tokens**: expiran y se revocan en el logout.
- **Archivos**: validación de MIME y tamaño; los certificados van en un disco privado y se descargan por un endpoint autorizado.
- **Eliminación de cuenta**: borra registros, archivos y tokens (Ley 1581 de 2012, habeas data).
- **PDF**: escapar siempre con `{{ }}` en Blade y desactivar los recursos remotos en dompdf.
