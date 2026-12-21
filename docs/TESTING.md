# Pruebas

## Herramientas

- **Pest**: framework de pruebas del backend (funciona sobre PHPUnit).
- **Vitest + Testing Library**: pruebas del frontend (ver [Frontend (Vitest)](#frontend-vitest)).
- **Laravel Pint**: estilo de código.
- **Larastan**: análisis estático. Empieza en nivel 5 y sube progresivamente.

## Base de datos de pruebas

Se usa una base MySQL separada, **`hojadevida_test`**, configurada en `api/phpunit.xml`. El trait `RefreshDatabase` la deja limpia en cada prueba.

Usar el mismo motor que en producción evita falsos positivos (enums, FK, funciones de fecha).

## Tipos de prueba

| Tipo | Carpeta | Qué prueba |
|---|---|---|
| Unit | `tests/Unit` | Clases aisladas (enums, helpers), sin HTTP ni BD si es posible |
| Feature | `tests/Feature` | Endpoints completos: HTTP → BD → JSON |

En cada endpoint se cubren como mínimo:

1. El caso exitoso (código y estructura del JSON).
2. La validación (422).
3. Sin autenticación (401).
4. **Acceso a recursos de otro usuario (403 o 404)**.

## Organización actual

| Carpeta | Contenido |
|---|---|
| `tests/Feature/Database` | Integridad de datos (FK, cascadas, índices únicos) y seeders |
| `tests/Feature/Api/V1` | Endpoints, un archivo por recurso |

`tests/Pest.php` aplica `TestCase` y `RefreshDatabase` a todo `tests/Feature`.

## Comandos

```bash
cd api
composer test                          # todas las pruebas
php8.3 artisan test --filter=Language  # solo las que coinciden con el nombre
composer lint                          # Pint: corrige el formato
composer analyse                       # Larastan (configuración en phpstan.neon)
composer test:coverage                 # pruebas + cobertura; falla si baja de 95 %
php8.3 artisan test --coverage-html=coverage   # reporte HTML línea por línea en api/coverage/
```

Antes de cada commit: `composer lint && composer analyse && composer test`.

## Cobertura de código

- **Driver:** PCOV (`sudo apt install php8.3-pcov`). Es una extensión del sistema, no un paquete de Composer. Se eligió frente a Xdebug porque solo mide cobertura y casi no agrega tiempo. Comprobar que está activo: `php8.3 --ri pcov`.
- **Qué se mide:** solo `app/`. Lo indica el bloque `<source>` de `api/phpunit.xml`, y PCOV detecta la misma carpeta (`pcov.directory`) al ejecutarse desde `api/`.
- **Mínimo: 95 %** (`--min=95` en el script `test:coverage`). No se exige 100 %, porque cada línea pesa ~0.18 % y eso empujaría a escribir pruebas solo para "pintar" líneas. Con 95 % se detecta una funcionalidad subida sin pruebas.
- **Estado (Fase 6):** 100 % (565 líneas). La única línea sin cubrir era una rama defensiva inalcanzable en `UpdateUserLanguageRequest` (`if (! $language instanceof Language) return false;`). Se reemplazó por `abort_unless(...)`, que se lee mejor y responde 404, coherente con el resto.
- **Límite de la métrica:** la cobertura de **líneas** dice qué se *ejecutó*, no qué se *verificó*. Un `abort_unless` en una línea cuenta como cubierto aunque su condición nunca haya sido falsa. Para medir si las pruebas detectan cambios en el código existe el *mutation testing*.

## Frontend (Vitest)

Las pruebas de `web/` usan **Vitest** (el ejecutor, que reutiliza la configuración de Vite), **jsdom** (un navegador simulado en Node) y **Testing Library** (`react`, `dom`, `user-event`, `jest-dom`). La API se simula con `vi.spyOn(globalThis, 'fetch')`, el equivalente de `Http::fake()`; no se usa MSW.

| Pest (backend) | Vitest (frontend) |
|---|---|
| `tests/...Test.php` en una carpeta aparte | `algo.test.ts(x)` **junto** al archivo que prueba |
| `tests/Pest.php` | `src/test/setup.ts`: limpia el DOM, los mocks y `localStorage` después de cada prueba |
| `Http::fake()` | `mockFetch()` y `jsonResponse()` de `src/test/http.ts` |
| `$this->get()` + `assertSee()` | `render()` / `renderWithProviders()` (`src/test/render.tsx`) + `screen.getBy...` |

**Criterios:**
- Buscar como un usuario: por etiqueta, texto o rol (`getByLabelText`, `getByRole`), no por clases CSS. Si una prueba no encuentra un input por su label, un lector de pantalla tampoco.
- Probar el comportamiento (lo que se ve y lo que se envía), no el estado interno del componente.
- `getBy` falla si no encuentra el elemento, `queryBy` devuelve `null` (para comprobar que algo no está) y `findBy` espera a que aparezca (respuestas asíncronas).
- Las pruebas corren con **`TZ=America/Bogota`** (`test.env` en `vite.config.ts`). Así detectan el desfase de un mes al formatear fechas sin `timeZone: 'UTC'`, que en la CI (UTC) pasaría inadvertido. La primera prueba de `dates.test.ts` comprueba que esa zona horaria está activa.

| Archivo | Qué cubre |
|---|---|
| `lib/api.test.ts` | Token Bearer, `Content-Type` (JSON y FormData), 204, `ApiError` con los errores 422, manejador del 401 (solo con token), nombre de las descargas |
| `lib/formErrors.test.ts` | Mensajes para 422, otros errores de la API y errores de red |
| `lib/dates.test.ts` | Formato de fechas en UTC con una zona horaria local detrás de UTC |
| `pages/educations/EducationForm.test.tsx` | "Currently studying" oculta y vacía la fecha de fin; errores 422 bajo cada campo (`aria-describedby`) |
| `pages/LoginPage.test.tsx` | Error de credenciales bajo el email; aviso general si no hay conexión; el token se guarda tras un login correcto |
| `pages/RegisterPage.test.tsx` | Errores 422 bajo cada campo; aviso general si no hay conexión (`mockRejectedValue`); envía `password_confirmation` y guarda el token |
| `auth/sessionExpiry.test.tsx` | Integración: un 401 en una página protegida borra el token y lleva al login con el aviso de sesión expirada. Usa `mockResolvedValueOnce` encadenado para dar una respuesta distinta a cada `fetch` |
| `auth/redirect.test.ts` | `getRedirectPath()` acepta rutas de la app y rechaza otros sitios, URLs completas y estados mal formados (`test.each`, el equivalente de los datasets de Pest) |
| `auth/redirectAfterLogin.test.tsx` | Integración: tras el login se vuelve a la página protegida pedida, o a `/` si no había ninguna. `renderWithProviders(ui, route)` arranca el `MemoryRouter` en esa URL |

```bash
cd web
npm test                 # una vez (lo que ejecuta la CI)
npm run test:watch       # modo vigilancia mientras se programa; q para salir
npx vitest run src/lib   # solo una carpeta
```

**Refactors:** primero se escriben (o se revisan) pruebas del comportamiento actual y se comprueba que pasan; después se cambia el código y se ejecutan las mismas pruebas sin tocarlas. Así se hizo el paso de login y registro a `useMutation`: la prueba nueva del error de red falló antes del refactor (el mensaje de login no terminaba en punto) y pasó después.

Antes de cada commit del frontend: `npm run format:check && npm run lint && npm test && npm run build`.

## Integración continua (GitHub Actions)

El workflow `.github/workflows/ci.yml` (en la raíz del monorepo) se ejecuta en cada **pull request** y en cada **push a `main`**. Tiene tres jobs que corren en paralelo, cada uno en una máquina Ubuntu 24.04 limpia:

| Job | Qué hace | Duración aprox. |
|---|---|---|
| **Pint and Larastan** | `vendor/bin/pint --test` y `composer analyse`. No necesita `.env` ni base de datos | ~30 s |
| **Tests** | Levanta un contenedor **MySQL 8.0** (`services`) con la base `hojadevida_test`, crea `.env` desde `.env.example`, genera `APP_KEY` y ejecuta `composer test:coverage` (PCOV, mínimo 95 %) | ~50 s |
| **Web** | En `web/`: instala Node con `actions/setup-node` (versión de `web/.nvmrc`), `npm ci`, y luego `format:check`, `lint`, `test` (Vitest) y `build` | ~1 min |

- **PHP:** se instala con la acción `shivammathur/setup-php@v2` (PHP 8.3 + extensiones `mbstring, dom, fileinfo, gd, pdo_mysql`). Es de un tercero, pero es el estándar de facto: la usan Laravel, Pest y PHPStan.
- **Conexión a MySQL:** las variables `DB_*` del job tienen prioridad sobre `.env`, porque Laravel no sobrescribe variables de entorno ya definidas. `DB_DATABASE` viene de `phpunit.xml`, igual que en local. La contraseña `password` en texto plano es aceptable: la base es desechable y solo existe durante el job.
- **Caché:** `actions/cache` guarda `~/.cache/composer` con una clave basada en el hash de `api/composer.lock`, así que solo se descargan paquetes cuando cambian las dependencias. En el job `web`, `setup-node` hace lo mismo con `cache: npm` y `web/package-lock.json`.
- **Node:** `npm ci` instala exactamente `package-lock.json` y falla si no coincide con `package.json` (el equivalente de `composer install`). Los parámetros `with` de una acción se leen desde la raíz del repositorio, por eso dicen `web/.nvmrc` aunque el job use `working-directory: web`.
- **Sin filtros por carpeta:** todos los jobs se ejecutan en cada PR, aunque solo cambie `api/` o `web/`. Un check obligatorio que se salta por un filtro `paths` queda "esperando" y bloquea el merge; con jobs de 1 a 2 minutos no compensa complicar el workflow.
- **Permisos:** `permissions: contents: read` (mínimo privilegio para el `GITHUB_TOKEN`).
- **Ver resultados:** en el PR (comprobaciones "CI / Pint and Larastan", "CI / Tests" y "CI / Web") o en la pestaña **Actions** del repositorio.

### Protección de `main`

Un **ruleset** de GitHub (Settings → Rules → Rulesets, nombre `main`) convierte la CI en obligatoria. No vive en el código: se configura en la web.

| Regla | Efecto |
|---|---|
| Restrict deletions | No se puede borrar `main` |
| Block force pushes | No se puede reescribir el historial de `main` |
| Require a pull request (0 aprobaciones) | Todo cambio entra por PR; no hay push directo. Son 0 aprobaciones porque hay un solo desarrollador y GitHub no permite aprobar el propio PR |
| Require status checks (`Pint and Larastan`, `Tests`, `Web`) + ramas actualizadas | El merge solo se habilita con la CI en verde y con la rama al día respecto a `main` |

La lista de *bypass* está vacía: las reglas aplican también al dueño del repositorio. Si se renombra un job en `ci.yml`, hay que actualizar el nombre de la comprobación en el ruleset. Si no, GitHub esperaría para siempre una comprobación que ya no existe.

### Actualización de dependencias (Dependabot)

`.github/dependabot.yml` le pide a GitHub que revise las dependencias **cada lunes** y abra PRs con las actualizaciones. No es un paquete: es un servicio de GitHub que lee el archivo desde `main`.

- **Composer** (`/api`): las versiones minor y patch llegan agrupadas en **un solo PR**. Las major llegan una por una, porque pueden traer cambios incompatibles. Los commits usan `chore(deps)` o `chore(deps-dev)`.
- **npm** (`/web`): los paquetes del frontend, con la misma política (minor y patch agrupados en un PR, major una por una). Después del merge: `git pull` y `npm install` en `web/`. No se incluye `api/package.json`: es el andamiaje de Vite que trae Laravel y la API no lo usa.
- **GitHub Actions** (`/`): actualiza las versiones de `actions/checkout`, `actions/cache`, `actions/setup-node` y `shivammathur/setup-php` en `ci.yml`.

**Cómo revisar un PR de Dependabot:**
1. Mirar el tipo de salto en cada paquete: patch (`x.y.Z`), minor (`x.Y.0`) o major (`X.0.0`). Leer las *release notes* que Dependabot incluye en el PR, sobre todo en las major.
2. Revisar qué cambió de verdad en `composer.lock`. Un PR "con 2 updates" puede mover también decenas de dependencias indirectas, como Symfony o Guzzle.
3. Esperar el ✅ de la CI. El ruleset no deja hacer merge sin él.
4. Hacer merge. Luego, en local: `git pull` y `composer install`, para que `vendor/` coincida con el nuevo `composer.lock`.

Si un PR queda desactualizado respecto a `main` y no se rebasa solo, se le pide a Dependabot con un comentario `@dependabot rebase` en el PR.

## Trampas conocidas

- **Archivos:** `Storage::fake('public')` en el `beforeEach` reemplaza el disco por uno temporal, y `UploadedFile::fake()->image()` genera imágenes reales (requiere la extensión `gd`). Las pruebas nunca tocan `storage/app/`.
- **Relaciones en caché entre peticiones:** `Sanctum::actingAs($user)` reutiliza **la misma instancia** de `User` en todas las peticiones de una prueba. Si una petición lee `$user->profile`, la relación queda cargada, y la siguiente petición no ve los cambios hechos después en la base de datos. Prepara los datos antes de la primera petición, o separa los casos en pruebas distintas.
- **Valores de un dataset que se crean al ejecutar la prueba** (archivos falsos, fechas con `now()`): escríbelos como closures, `'a GIF' => fn () => UploadedFile::fake()->image('a.gif')`. Pest las resuelve justo antes de cada caso.
- **Probar el PDF:** el contenido de un PDF es binario y está comprimido, así que no se busca texto en él. Hay tres técnicas, según lo que se quiera comprobar:
  - **La plantilla**: `$this->view('pdf.cv', [...])` renderiza el HTML sin dompdf.
  - **Los datos que el controlador pasa a la vista**: `View::composer('pdf.cv', fn ($view) => ...)` los captura durante la descarga.
  - **Que dompdf funcionó**: comprobar que la respuesta empieza con `%PDF-`, y que contiene `/Subtype /Image` cuando hay una imagen.
- **Simular un disco que falla:** `Storage::fake()` nunca falla al escribir. `failingDisk('public')` (en `tests/Pest.php`) reemplaza el disco por un *mock* de Mockery cuyo `putFileAs()` devuelve `false`, y que hace fallar la prueba si algo intenta borrar un archivo. Con `Exceptions::fake()` + `Exceptions::assertReported(...)` se comprueba que el error quedó registrado en el log.

## Larastan

- Configuración: `api/phpstan.neon`, **nivel 8**, con `parseModelCastsMethod: true` para que Larastan lea el método `casts()` de los modelos. Sin esa opción, las fechas y los enums aparecerían como `string`. Analiza `app`, `database` y `routes`. `tests/` queda fuera, porque Pest usa `$this` dentro de closures.
- No se silencian errores con `@phpstan-ignore` ni con un *baseline*: se corrige la causa.
- Ayuda a Larastan: PHPDoc genérico en las relaciones (`@return HasMany<Skill, $this>`), `@mixin Model` en los Resources y `@extends Factory<Model>` en las factories.
- **Estrechar tipos (*type narrowing*)**: cuando un valor puede ser de varios tipos (`string|false`, `object|string|null`), se comprueba con un `if` + `throw`/`return` (`$path === false`, `instanceof Language`). Debajo del `if`, Larastan conoce el tipo exacto. `abort_if()` y `throw_if()` también estrechan el tipo. Su PHPDoc declara un retorno `never` cuando la condición es `true` (`@return ($condition is true ? never : ...)`), y PHPStan lo usa.
- **Usuario autenticado**: `#[CurrentUser] User $user` en lugar de `$request->user()`, que es `User|null`. Funciona en los métodos del controlador y en `authorize()` y `rules()` de los Form Requests, porque Laravel los llama a través del contenedor.
- Historial: nivel 5 → 7 → 8 (Fase 6). El nivel 7 encontró un bug real: `store()` devuelve `false` si el disco falla, y se guardaba `false` en la base de datos con una respuesta 200.
- Larastan no reemplaza las pruebas: no detecta errores cuando un parámetro está declarado como `mixed`. Por ejemplo, `findOrFail($model)` en una relación `BelongsToMany` pasa el análisis, pero falla al ejecutarse.

## Rendimiento (entorno local)

Con disco HDD, `RefreshDatabase` tarda unos 25 s en recrear el esquema. MySQL de desarrollo usa `/etc/mysql/mysql.conf.d/zz-development.cnf` (`innodb_flush_log_at_trx_commit = 2`, sin binlog) para bajar de 69 s a 25 s. **Nunca usar esa configuración en producción.**
