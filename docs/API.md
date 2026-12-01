# API

- URL base: `/api/v1`
- Formato: JSON (`Accept: application/json`)
- Autenticación: `Authorization: Bearer {token}`
- Idioma de mensajes y errores: inglés
- Expiración de tokens: `SANCTUM_TOKEN_EXPIRATION` en minutos (por defecto 1440 = 24 h; `0` = no expira). Un token vencido responde `401`.

> Borrador. Cada endpoint se documenta en detalle (request, response, errores) cuando se implementa.

## Formato de errores

```json
// 422 Validation error
{
  "message": "The email field is required.",
  "errors": { "email": ["The email field is required."] }
}

// 401, 403, 404, 429
{ "message": "Unauthenticated." }
```

## Límites de peticiones (rate limiting)

Definidos en `AppServiceProvider::configureRateLimiting()`. Al superarlos, la API responde **429** con el header `Retry-After` (segundos de espera).

| Limitador | Rutas | Límite | Se cuenta por |
|---|---|---|---|
| `api` | Todas | 60/min | Usuario autenticado, o IP si es invitado |
| `login` | `POST /auth/login` | 5/min | Email (sin mayúsculas ni espacios) + IP |
| `register` | `POST /auth/register` | 5/min | IP |

Los límites se suman: un login cuenta para `login` y para `api`.

```json
// 429
{ "message": "Too Many Attempts." }
```

## Endpoints planeados

Leyenda de **Auth**: — público · 🔑 token

### Autenticación y cuenta
| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| POST | `/auth/register` | — | Registro ✅ |
| POST | `/auth/login` | — | Devuelve un token ✅ |
| POST | `/auth/logout` | 🔑 | Revoca el token actual ✅ |
| GET | `/me` | 🔑 | Usuario autenticado ✅ |
| PUT | `/me/password` | 🔑 | Cambia la contraseña (pide la actual) ✅ |
| DELETE | `/me` | 🔑 | Elimina la cuenta y todos sus datos (pide la contraseña) ✅ |

### Hoja de vida
| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| GET / PUT | `/me/profile` | 🔑 | Información personal ✅ |
| POST / DELETE | `/me/profile/photo` | 🔑 | Foto de perfil ✅ |
| CRUD | `/me/educations` | 🔑 | Formación académica ✅ |
| CRUD | `/me/work-experiences` | 🔑 | Experiencia laboral ✅ |
| CRUD | `/me/references` | 🔑 | Referencias ✅ |
| CRUD | `/me/skills` | 🔑 | Habilidades ✅ |
| CRUD | `/me/courses` | 🔑 | Cursos y certificaciones ✅ |
| POST / GET / DELETE | `/me/courses/{course}/certificate` | 🔑 | Subir, descargar y borrar el certificado ✅ |
| GET | `/languages` | — | Catálogo de idiomas ✅ |
| GET / POST | `/me/languages` | 🔑 | Listar y agregar idiomas ✅ |
| PUT / DELETE | `/me/languages/{language}` | 🔑 | Editar y quitar un idioma ✅ |
| GET | `/me/cv` | 🔑 | Hoja de vida consolidada ✅ |
| GET | `/me/cv/pdf` | 🔑 | Descarga en PDF ✅ |

CRUD = `GET` (listar), `POST` (crear), `GET /{id}`, `PUT /{id}`, `DELETE /{id}`.

✅ = implementado.

## Endpoints implementados

### `POST /auth/register`

Crea una cuenta y devuelve un token, así que el usuario queda autenticado sin un login adicional.

**Body**
| Campo | Reglas |
|---|---|
| `email` | Obligatorio, email válido, máx. 255, único. Se guarda sin espacios y en minúsculas |
| `password` | Obligatorio, 8 a 72 caracteres, con letras y números (`Password::defaults()` en `AppServiceProvider`) |
| `password_confirmation` | Debe coincidir con `password` |

**201 Created**
```json
{
  "data": {
    "token": "1|Xk9...",
    "user": { "id": 1, "email": "ana@example.com", "created_at": "2026-11-25T17:00:00.000000Z" }
  }
}
```

**422**: datos inválidos o email ya registrado (sin importar mayúsculas).

### `POST /auth/login`

Intercambia credenciales por un token nuevo. Cada login crea un token distinto (uno por dispositivo).

**Body**: `email` (obligatorio, email válido) y `password` (obligatorio). La política de contraseñas no se aplica aquí.

**200 OK**: la misma forma que `/auth/register`.

**422**: datos inválidos o credenciales incorrectas. Para credenciales incorrectas el mensaje es siempre el mismo y no revela si el email existe:
```json
{
  "message": "These credentials do not match our records.",
  "errors": { "email": ["These credentials do not match our records."] }
}
```

### `POST /auth/logout` 🔑

Revoca **solo** el token con el que se hizo la petición. Los tokens de otros dispositivos siguen activos.

**204 No Content**

**401**: token ausente, inválido, revocado o expirado.

### `GET /me` 🔑

Devuelve el usuario dueño del token.

**200 OK**
```json
{ "data": { "id": 1, "email": "ana@example.com", "created_at": "2026-11-25T17:00:00.000000Z" } }
```

**401**: sin token válido.

### `PUT /me/password` 🔑

Cambia la contraseña. **Revoca todos los demás tokens del usuario** y mantiene el de la petición actual: si alguien robó la contraseña, queda desconectado.

**Body**
| Campo | Reglas |
|---|---|
| `current_password` | Obligatorio, debe coincidir con la contraseña actual |
| `password` | Obligatorio, `Password::defaults()` y distinta de la actual |
| `password_confirmation` | Debe coincidir con `password` |

**204 No Content**

**422**: contraseña actual incorrecta, o nueva contraseña inválida o igual a la actual.

**401**: sin token válido.

### `DELETE /me` 🔑

Elimina **de forma irreversible** la cuenta, toda la hoja de vida y todos los tokens del usuario, dentro de una transacción. Después del commit borra también la foto de perfil y los certificados. Los idiomas del catálogo no se tocan.

**Body**: `password` (obligatorio, debe ser la contraseña actual).

**204 No Content**

**422**: contraseña ausente o incorrecta. No se borra nada.

**401**: sin token válido.

### `GET /me/profile` 🔑

**200 OK**: el perfil, o `{ "data": null }` si el usuario aún no lo ha llenado.
```json
{
  "data": {
    "first_name": "Ana",
    "last_name": "Pérez",
    "identification_type": "CC",
    "identification_number": "1020304050",
    "birth_date": "1995-04-20",
    "phone": "+57 300 123 4567",
    "address": "Calle 10 # 20-30",
    "city": "Medellín",
    "summary": "Backend developer.",
    "photo_url": "http://localhost:8000/storage/photos/aB3x9K...jpg",
    "updated_at": "2026-11-26T15:00:00.000000Z"
  }
}
```

### `PUT /me/profile` 🔑

Crea o **reemplaza** el perfil completo. Los campos opcionales que se omiten quedan en `null`.

| Campo | Reglas |
|---|---|
| `first_name`, `last_name` | Obligatorios, máx. 100 |
| `identification_type` | Obligatorio: `CC`, `CE`, `TI`, `PA`, `PPT` |
| `identification_number` | Obligatorio, alfanumérico, máx. 30. Se eliminan puntos, espacios y guiones, y se pasa a mayúsculas. Único por tipo de documento |
| `birth_date` | Obligatorio, `Y-m-d`, edad entre 16 y 100 años |
| `phone` | Obligatorio, máx. 30: dígitos, espacios, `+`, `-` y `()` |
| `address` | Opcional, máx. 255 |
| `city` | Obligatorio, máx. 100 |
| `summary` | Opcional, máx. 2000 |

**201 Created** si se creó · **200 OK** si se actualizó. El cuerpo es el mismo que en `GET`.

**422**: datos inválidos o documento ya registrado por otro usuario.

### `POST /me/profile/photo` 🔑

Sube o **reemplaza** la foto de perfil. Se envía como `multipart/form-data`, con `POST` y no con `PUT`, porque PHP solo interpreta los archivos en peticiones `POST`.

| Campo | Reglas |
|---|---|
| `photo` | Obligatorio. Imagen JPEG, PNG o WebP (se verifica el contenido, no la extensión). Máx. 2 MB y 4000×4000 px. SVG no permitido |

- Se guarda en el disco `public` (`storage/app/public/photos/`) con un nombre aleatorio. La foto anterior se borra.
- La respuesta trae `photo_url`; la ruta interna (`photo_path`) nunca se expone.
- Requiere `php artisan storage:link` para que `/storage/...` sea accesible.

**200 OK**: el perfil (igual que en `GET /me/profile`).

**404**: el usuario aún no ha creado su perfil.

**422**: archivo ausente o inválido.

### `DELETE /me/profile/photo` 🔑

Borra el archivo y deja `photo_url` en `null`.

**204 No Content**, también si no había foto.

**404**: el usuario aún no ha creado su perfil.

### Reglas comunes de los CRUD de la hoja de vida 🔑

- Solo se listan y modifican los registros **del usuario autenticado**. El `user_id` nunca se toma del request.
- Un registro de otro usuario responde **404**, no 403, para no revelar que el id existe (`Response::denyAsNotFound()` en la Policy).
- `PUT` reemplaza el registro completo: los campos opcionales omitidos quedan en `null`.
- `POST` → **201**, `GET`/`PUT` → **200**, `DELETE` → **204**.

### `/me/educations`

`GET` lista los registros con los estudios actuales primero y luego por `start_date` descendente.

| Campo | Reglas |
|---|---|
| `institution`, `title` | Obligatorios, máx. 150 |
| `level` | Obligatorio: `high_school`, `technical`, `technologist`, `undergraduate`, `specialization`, `master`, `doctorate` |
| `start_date` | Obligatorio, `Y-m-d`, no futura |
| `is_current` | Obligatorio, booleano |
| `end_date` | `Y-m-d`, no futura, `>= start_date`. **Obligatoria** si `is_current = false`, **prohibida** si `is_current = true` |
| `description` | Opcional, máx. 2000 |

```json
{
  "data": {
    "id": 7,
    "institution": "Universidad de Antioquia",
    "title": "Systems Engineering",
    "level": "undergraduate",
    "start_date": "2015-02-01",
    "end_date": "2020-06-30",
    "is_current": false,
    "description": "Thesis on distributed systems."
  }
}
```

### `/me/work-experiences`

Parámetro de ruta: `{work_experience}`. `GET` lista los registros con los empleos actuales primero y luego por `start_date` descendente.

| Campo | Reglas |
|---|---|
| `company`, `position` | Obligatorios, máx. 150 |
| `start_date`, `is_current`, `end_date` | Las mismas reglas que en `/me/educations` |
| `responsibilities` | Obligatorio, máx. 2000 |
| `achievements` | Opcional, máx. 2000 |

```json
{
  "data": {
    "id": 3,
    "company": "Acme S.A.S.",
    "position": "Backend Developer",
    "start_date": "2019-03-01",
    "end_date": "2023-08-31",
    "is_current": false,
    "responsibilities": "Design and maintain REST APIs.",
    "achievements": "Reduced response times by 40%."
  }
}
```

### `/me/references`

Modelo `CvReference` (tabla `cv_references`); parámetro de ruta: `{reference}`. `GET` lista primero las referencias profesionales y luego por `full_name`.

| Campo | Reglas |
|---|---|
| `full_name` | Obligatorio, máx. 150 |
| `type` | Obligatorio: `personal`, `professional` |
| `company`, `position` | Máx. 150. **Obligatorios** si `type = professional`, opcionales si es `personal` |
| `phone` | Obligatorio, máx. 30: dígitos, espacios, `+`, `-` y `()` |
| `email` | Opcional, email válido, máx. 255. Se guarda sin espacios y en minúsculas |

```json
{
  "data": {
    "id": 4,
    "full_name": "Carlos Gómez",
    "type": "professional",
    "company": "Acme S.A.S.",
    "position": "Engineering Manager",
    "phone": "+57 300 765 4321",
    "email": "carlos@example.com"
  }
}
```

### `/me/skills`

`GET` lista las habilidades ordenadas por `category` y luego por `name`.

| Campo | Reglas |
|---|---|
| `name` | Obligatorio, máx. 100. **Único entre las habilidades del usuario**, sin distinguir mayúsculas ("PHP" = "php"). Otro usuario sí puede usar el mismo nombre |
| `category` | Obligatorio: `technical`, `soft`, `tool`, `other` |
| `level` | Obligatorio: `basic`, `intermediate`, `advanced`, `expert` |

**422** si el usuario ya tiene una habilidad con ese nombre. Al editar, la habilidad puede conservar su propio nombre.

```json
{ "data": { "id": 12, "name": "Laravel", "category": "technical", "level": "advanced" } }
```

### `/me/courses`

`GET` lista los cursos con el más reciente primero (`completed_at` descendente).

| Campo | Reglas |
|---|---|
| `name`, `institution` | Obligatorios, máx. 150 |
| `completed_at` | Obligatoria, `Y-m-d`, no futura |
| `expires_at` | Opcional, `Y-m-d`, **estrictamente posterior** a `completed_at`. Puede ser futura (certificación vigente) |

El certificado no se recibe en este CRUD: tiene sus propios endpoints (abajo). `has_certificate` indica si el curso tiene uno. `DELETE` del curso también borra su archivo.

```json
{
  "data": {
    "id": 5,
    "name": "AWS Certified Developer",
    "institution": "Amazon Web Services",
    "completed_at": "2024-05-10",
    "expires_at": "2027-05-10",
    "has_certificate": true
  }
}
```

### `/me/courses/{course}/certificate`

El certificado se guarda en el disco **privado** `local` (`storage/app/private/certificates/`), con un nombre aleatorio. No tiene URL pública: solo se obtiene por `GET`, con token y siendo dueño del curso. Un curso de otro usuario responde **404** en los tres métodos.

| Método | Descripción | Respuestas |
|---|---|---|
| `POST` | Sube o **reemplaza** el certificado (`multipart/form-data`). El anterior se borra | **200** con el curso · **422** |
| `GET` | Descarga el archivo (`Content-Disposition: attachment`) con un nombre legible: `aws-certified-developer.pdf` | **200** · **404** si no tiene certificado |
| `DELETE` | Borra el archivo; el curso se conserva | **204**, también si no había certificado |

| Campo (`POST`) | Reglas |
|---|---|
| `certificate` | Obligatorio. PDF, JPG o PNG (se verifica el contenido). Máx. 5 MB |

### `/me/languages`

Idiomas que habla el usuario, elegidos del catálogo `GET /languages`. Cada uno se guarda como una fila de la tabla pivote `language_user` (modelo `LanguageUser`), con su nivel y su certificación. No hay `GET /me/languages/{language}`.

- `{language}` es el **id del idioma en el catálogo**, no el id de la fila del pivote.
- `PUT` y `DELETE` sobre un idioma que el usuario no habla responden **404**, incluso con datos inválidos.
- `DELETE` solo quita el idioma de la hoja de vida; el idioma sigue en el catálogo.
- `GET` lista los idiomas ordenados por `name`.

**`POST /me/languages`**
| Campo | Reglas |
|---|---|
| `language_id` | Obligatorio, debe existir en el catálogo. El usuario no puede agregar dos veces el mismo idioma |
| `level` | Obligatorio: `A1`, `A2`, `B1`, `B2`, `C1`, `C2`, `native` |
| `certification` | Opcional, máx. 100 |

**`PUT /me/languages/{language}`**: `level` y `certification` con las mismas reglas. El idioma no se puede cambiar: para eso se quita y se agrega otro.

```json
{
  "data": {
    "id": 1,
    "code": "en",
    "name": "English",
    "level": "B2",
    "certification": "IELTS"
  }
}
```

### `GET /me/cv`

Toda la hoja de vida en una sola respuesta.

- Cada sección usa el mismo Resource y el mismo orden que su endpoint propio.
- `email` es el correo de la cuenta, que se usa como dato de contacto.
- `profile` es `null` si el usuario aún no lo ha llenado. Las secciones sin registros son `[]`.
- Las relaciones se cargan con *eager loading* en `User::loadCv()`: una consulta por sección, sin importar cuántos registros haya. `GET /me/cv/pdf` usa el mismo método.

**200 OK**
```json
{
  "data": {
    "email": "ana@example.com",
    "profile": { "first_name": "Ana", "last_name": "Pérez", "...": "..." },
    "educations": [ { "id": 7, "institution": "Universidad de Antioquia", "...": "..." } ],
    "work_experiences": [],
    "references": [],
    "skills": [],
    "languages": [],
    "courses": []
  }
}
```

### `GET /me/cv/pdf`

Descarga la hoja de vida en PDF (`Content-Type: application/pdf`, `Content-Disposition: attachment`). El nombre del archivo se forma con el nombre del usuario: `ana-perez-cv.pdf`.

- Se genera con **dompdf** (`barryvdh/laravel-dompdf`) a partir de la vista Blade `resources/views/pdf/cv.blade.php`, con los mismos datos y el mismo orden que `GET /me/cv`.
- Las secciones vacías se omiten. Los textos del usuario se escapan, y los saltos de línea se convierten en `<br>`.
- dompdf no descarga recursos remotos (`enable_remote => false`), aunque el usuario escriba una URL en sus textos.
- Los textos fijos de la plantilla están en inglés. Los valores de los enums se muestran con su `label()` (`Bachelor's degree`, `B2 (Upper intermediate)`), no con el valor guardado.
- Si el perfil tiene foto, aparece en el encabezado. El controlador la lee del disco `public` y la incrusta como **data URI** (`data:image/jpeg;base64,...`), así dompdf no necesita acceso remoto. Si el archivo no existe en el disco, el PDF se genera sin foto.

**200 OK**: el archivo PDF.

**404**: el usuario aún no ha creado su perfil.

### `GET /languages`

Catálogo de idiomas ordenado por `name`. Público y sin paginación.

**200 OK**
```json
{
  "data": [
    { "id": 1, "code": "en", "name": "English" },
    { "id": 2, "code": "es", "name": "Spanish" }
  ]
}
```
