# Hoja de Vida

Plataforma para registrar y administrar hojas de vida (CV) y generarlas en PDF.

Es un proyecto de aprendizaje de Laravel, APIs REST, React, pruebas automatizadas y DevOps.

## Funcionalidades

- Registro, inicio y cierre de sesión con tokens Bearer (Laravel Sanctum). La API también permite cambiar la contraseña y eliminar la cuenta con todos sus datos (todavía sin pantalla en el frontend).
- Perfil con foto.
- Secciones de la hoja de vida: experiencia laboral, educación, cursos (con certificado adjunto), habilidades, idiomas (de un catálogo) y referencias.
- Vista previa de la hoja de vida y descarga en PDF.

## Estructura

| Carpeta    | Contenido                                              |
| ---------- | ------------------------------------------------------ |
| `api/`     | Backend: API REST en Laravel 13 (`/api/v1`)            |
| `web/`     | Frontend: React + TypeScript con Vite (consume la API) |
| `docs/`    | Documentación técnica                                  |
| `.github/` | CI (GitHub Actions) y Dependabot                       |

## Documentación

- [Arquitectura](docs/ARCHITECTURE.md)
- [Base de datos](docs/DATABASE.md)
- [API](docs/API.md)
- [Pruebas](docs/TESTING.md)
- [Roadmap](docs/ROADMAP.md)

## Requisitos

- PHP 8.3 o superior con las extensiones `curl`, `dom`, `fileinfo`, `gd`, `mbstring`, `openssl`, `pdo_mysql`, `tokenizer`, `xml` y `zip`
- Composer 2
- MySQL 8.0 o superior
- Node.js 26 LTS para el frontend (recomendado con nvm: `nvm use` dentro de `web/` lee `.nvmrc`)
- Git
- Opcional: la extensión PCOV (`sudo apt install php8.3-pcov`) para medir la cobertura de las pruebas

## Instalación

### 1. Clonar el repositorio

```bash
git clone https://github.com/elvisdev89/hojadevida.git
cd hojadevida
```

### 2. Bases de datos

La aplicación usa dos bases de MySQL: `hojadevida` para desarrollo y `hojadevida_test` para las pruebas, que se vacía en cada ejecución. Desde una consola de MySQL con un usuario administrador (`sudo mysql`):

```sql
CREATE DATABASE hojadevida CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE hojadevida_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'hojadevida'@'localhost' IDENTIFIED BY 'your-password';
GRANT ALL PRIVILEGES ON hojadevida.* TO 'hojadevida'@'localhost';
GRANT ALL PRIVILEGES ON hojadevida_test.* TO 'hojadevida'@'localhost';
```

### 3. Backend (`api/`)

```bash
cd api
composer install
cp .env.example .env
```

En `.env`, escribe la contraseña del usuario de MySQL en `DB_PASSWORD`. Las pruebas usan las mismas credenciales con la base `hojadevida_test`, definida en `phpunit.xml`. Luego:

```bash
php artisan key:generate
php artisan migrate --seed
php artisan storage:link
```

- `migrate --seed` crea las tablas y carga el catálogo de idiomas. En entorno local (`APP_ENV=local`) también crea un usuario de prueba con una hoja de vida de ejemplo.
- `storage:link` crea el enlace `public/storage`, necesario para que las fotos de perfil tengan una URL pública. Los certificados de los cursos se guardan en el disco privado y solo se descargan con token.

### 4. Frontend (`web/`)

```bash
cd ../web
nvm install     # instala la versión de Node indicada en .nvmrc
npm install
```

`web/.env` ya apunta a la API local (`VITE_API_URL=http://localhost:8000/api/v1`). Si la API corre en otra dirección, cámbiala ahí.

## Ejecución

Se necesitan dos terminales, y MySQL debe estar en ejecución (`sudo systemctl start mysql`).

**Terminal 1: API**

```bash
cd api
php artisan serve
```

La API queda en `http://localhost:8000`.

**Terminal 2: frontend**

```bash
cd web
nvm use
npm run dev
```

Abre **http://localhost:5173** en el navegador.

### Usuario de prueba

| Email              | Contraseña |
| ------------------ | ---------- |
| `demo@example.com` | `password` |

Solo existe en entorno local. También se puede crear una cuenta desde "Register".

> **Nota:** `composer dev` (incluido por Laravel) también levanta el Vite que trae `api/` para vistas Blade, que esta API no usa. Para desarrollar basta con `php artisan serve`.

## Después de actualizar el código

Tras un `git pull` que traiga cambios de dependencias o migraciones:

```bash
cd api
composer install
php artisan migrate

cd ../web
npm install
```

## Pruebas y calidad

**Backend** (en `api/`):

| Comando                  | Qué hace                                                         |
| ------------------------ | ---------------------------------------------------------------- |
| `composer test`          | Pruebas con Pest (usa la base `hojadevida_test`)                 |
| `composer test:coverage` | Pruebas con cobertura; falla por debajo del 95 % (requiere PCOV) |
| `composer lint`          | Formatea el código con Laravel Pint                              |
| `composer analyse`       | Análisis estático con Larastan                                   |

**Frontend** (en `web/`):

| Comando                | Qué hace                                                 |
| ---------------------- | -------------------------------------------------------- |
| `npm test`             | Pruebas con Vitest y Testing Library                     |
| `npm run test:watch`   | Pruebas en modo vigilancia mientras se programa          |
| `npm run lint`         | ESLint                                                   |
| `npm run format`       | Formatea el código con Prettier                          |
| `npm run format:check` | Comprueba el formato sin modificar archivos              |
| `npm run build`        | Verifica los tipos y genera el sitio estático en `dist/` |

Cada pull request ejecuta en GitHub Actions las pruebas y los controles de calidad de las dos partes. Ver [docs/TESTING.md](docs/TESTING.md).

## Configuración

Variables de `api/.env` propias de este proyecto, además de las estándar de Laravel:

| Variable                   | Valor por defecto | Para qué                                                                                               |
| -------------------------- | ----------------- | ------------------------------------------------------------------------------------------------------ |
| `SANCTUM_TOKEN_EXPIRATION` | `1440`            | Minutos de validez del token de sesión (24 horas). Al vencer, el frontend vuelve al login con un aviso |
| `MAIL_MAILER`              | `log`             | En desarrollo, los correos se escriben en `storage/logs/laravel.log`                                   |

## Problemas frecuentes

- **`php -v` muestra otra versión de PHP.** Si hay varias instaladas, usa `php8.3` en lugar de `php` en los comandos, o cambia la versión por defecto con `sudo update-alternatives --config php`.
- **El cliente `mysql` es de otra versión (por ejemplo, el de Anaconda).** Usa el del sistema: `/usr/bin/mysql`.
- **El frontend muestra "Could not connect to the server".** La API no está en ejecución, o `VITE_API_URL` en `web/.env` no coincide con su dirección.
- **Las fotos de perfil no se ven.** Falta `php artisan storage:link`, o `APP_URL` en `api/.env` no coincide con la dirección de la API.
- **Las pruebas fallan con un error de conexión a MySQL.** Falta la base `hojadevida_test` o el usuario no tiene permisos sobre ella.
