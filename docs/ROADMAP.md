# Roadmap

Leyenda: [x] hecho · [ ] pendiente

## Fase 1: Análisis y arquitectura
- [x] Análisis de requerimientos y decisiones de alcance
- [x] Modelo entidad-relación (`DATABASE.md`)
- [x] Arquitectura (`ARCHITECTURE.md`)
- [x] Estructura del monorepo y documentación inicial
- [x] Verificación del entorno (PHP 8.3.36, MySQL 8.0.46)
- [x] Configurar `php` de la CLI en la versión 8.3
- [x] Crear el repositorio en GitHub y hacer el primer commit

## Fase 2: Fundamentos de Laravel
- [x] Crear el proyecto Laravel 13 en `api/` con Pest
- [x] Configurar `.env` y las bases `hojadevida` y `hojadevida_test`
- [x] Adaptar las migraciones por defecto (sin `name`, `sessions` ni `password_reset_tokens`)
- [x] Instalar la API y Sanctum (`install:api`)
- [x] Hacer configurable la expiración del token (`SANCTUM_TOKEN_EXPIRATION`)
- [x] Crear los enums
- [x] Crear las migraciones
- [x] Crear los modelos y las relaciones
- [x] Crear las factories y las pruebas de integridad de datos
- [x] Crear los seeders (catálogo de idiomas y usuario demo)
- [x] Crear el primer endpoint: `GET /api/v1/languages`
- [x] Hacer que los errores se respondan en JSON
- [x] Configurar Pint y Larastan (nivel 5)

## Fase 3: Autenticación y usuarios
- [x] Registro
- [x] Login y logout
- [x] `GET /me`
- [x] Cambio de contraseña (revoca los demás tokens)
- [x] Eliminación de la cuenta y de todos sus datos (los archivos se agregan en la Fase 5)
- [x] Rate limiting (`api`, `login`, `register`)

## Fase 4: Gestión de la hoja de vida
- [x] Información personal
- [x] Formación académica
- [x] Experiencia laboral
- [x] Referencias
- [x] Habilidades
- [x] Idiomas (desde el catálogo)
- [x] Cursos y certificaciones
- [x] Hoja de vida consolidada

## Fase 5: Documentos
- [x] Foto de perfil
- [x] Certificados adjuntos (disco privado)
- [x] Borrar la foto y los certificados al eliminar la cuenta (`DELETE /me`)
- [x] Plantilla Blade del CV
- [x] Generación y descarga del PDF (dompdf)
- [x] Nombres legibles de los enums en el PDF (`label()`)
- [x] Foto de perfil en el PDF (data URI)

## Fase 6: Pruebas y calidad
- [x] Cobertura de código (PCOV, 100 %, mínimo 95 % con `composer test:coverage`)
- [x] Subir el nivel de Larastan (5 → 8; los niveles 9 y 10 quedan opcionales)
  - [x] Nivel 7 (manejo de `store()` cuando el disco falla)
  - [x] Nivel 8 (`#[CurrentUser]` en lugar de `$request->user()`)
- [ ] Refactorizaciones
  - [x] Llevar el orden de cada sección a un *local scope* `ordered()` del modelo (antes estaba repetido en cada `index` y en `User::loadCv()`)

## Fase 7: CI/CD y despliegue
- [x] Workflow de Pint y Larastan (`.github/workflows/ci.yml`, job `quality`)
- [x] Workflow de pruebas con MySQL (mismo archivo, job `tests`: MySQL 8.0 como service, cobertura mínima 95 %)
- [x] Protección de la rama `main` (ruleset: PR obligatorio y CI en verde)
- [x] Dependabot: PRs semanales de actualización (Composer agrupado en minor/patch, y GitHub Actions)
- [ ] Preparación para producción
- [ ] Despliegue automatizado (pendiente de elegir el hosting)

## Fase 8: Frontend (`web/`, React + TypeScript + Vite)
- [x] Proyecto base: Node 26 LTS (`.nvmrc`), plantilla `react-ts` de `create-vite`, ESLint
- [x] Cliente de la API y autenticación
  - [x] React Router, Tailwind, cliente `lib/api.ts`, variables de entorno y prueba de conexión (CORS)
  - [x] Login, logout y contexto de autenticación (token en `localStorage`, validación con `GET /me` al recargar)
  - [x] Registro y rutas protegidas (`ProtectedRoute` y `GuestRoute` como *layout routes*)
- [x] Perfil y secciones del CV (formularios CRUD, errores 422 de Laravel en el formulario)
  - [x] TanStack Query, layout de páginas privadas (`AppLayout`) y formulario del perfil
  - [x] Foto de perfil (subida `multipart/form-data` al elegir el archivo, y borrado)
  - [x] Secciones con lista (rutas separadas: lista, `/new` y `/:id/edit`)
    - [x] Educación (patrón de las demás: formulario compartido, `invalidateQueries`, fechas en UTC)
    - [x] Experiencia laboral
    - [x] Referencias
    - [x] Habilidades (lista agrupada por categoría)
    - [x] Cursos (subida, descarga como Blob y borrado del certificado)
    - [x] Idiomas (catálogo con `staleTime: Infinity`; edición a partir de la lista)
- [x] Vista del CV y descarga del PDF (`/` = "My CV" con `GET /me/cv`; menú en barra lateral)
- [x] Calidad: pruebas (Vitest + Testing Library), job `web` en la CI, Dependabot para npm
  - [x] Pruebas con Vitest y Testing Library (`api`, `formErrors`, `dates`, formulario de educación, login)
  - [x] Job `web` en la CI (check obligatorio en el ruleset) y Dependabot para npm
- [x] Mejoras del frontend
  - [x] Sesión expirada: un 401 con token cierra la sesión y lleva al login con un aviso
  - [x] Volver a la página pedida después del login (`state.from` + `getRedirectPath()`)
  - [x] Login y registro con `useMutation` (refactor, con pruebas antes y después)

## Fuera de alcance por ahora
- Recuperación de contraseña
- Verificación de correo electrónico
- Rol administrador
- Varias hojas de vida por usuario
- Enlace público para compartir el CV
