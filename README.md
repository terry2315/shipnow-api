# ShipNow API

API REST desarrollada con **Node.js**, **Express**, **MongoDB** y **Mongoose**, organizada mediante una arquitectura profesional por capas.

Este README consolida:

- **Módulo 1 — Estructura profesional**
- **Módulo 2 — Mocking y seed**
- **Módulo 3 — Manejo profesional de errores**
- **Módulo 4 — Logging y monitoreo**
- **Módulo 5 — Swagger / OpenAPI**
- **Módulo 6 — Testing funcional**
- **Módulo 7 — Uploads con Multer**
- **Módulo 8 — Performance, producción y Docker**

---

## Objetivo general

ShipNow implementa el flujo:

```text
Router
  ↓
Controller
  ↓
Service
  ↓
Repository
  ↓
Model / MongoDB
```

Capas y responsabilidades transversales:

```text
Environment Config
Error Handler
Request Logger
Winston Logger
Swagger / OpenAPI
Upload Middleware
Health Check
```

La API incorpora configuración por entorno, validación de variables críticas, logging, documentación, testing, carga controlada de archivos, paginación y ejecución mediante Docker.

---

# Tecnologías

- Node.js
- Express
- MongoDB
- Mongoose
- dotenv
- bcrypt
- `@faker-js/faker`
- Winston
- `winston-daily-rotate-file`
- Multer
- Swagger / OpenAPI
- `swagger-jsdoc`
- `swagger-ui-express`
- Mocha
- Chai
- Supertest
- Cross-env
- Nodemon
- Docker
- JavaScript ES Modules

---

# Arquitectura

```text
shipnow-api-95295/
├── logs/
├── uploads/
│   ├── users/documents/
│   ├── orders/proofs/
│   └── test/
├── src/
│   ├── config/
│   │   ├── db.js
│   │   ├── env.config.js
│   │   ├── logger.config.js
│   │   ├── swagger.config.js
│   │   └── upload.config.js
│   ├── constants/
│   ├── controllers/
│   │   └── health.controller.js
│   ├── docs/
│   │   ├── components.swagger.js
│   │   ├── users.swagger.js
│   │   ├── order/orders.swagger.js
│   │   ├── mocks.swagger.js
│   │   ├── logger.swagger.js
│   │   └── uploads.swagger.js
│   ├── errors/
│   ├── middlewares/
│   │   ├── errorHandler.middleware.js
│   │   ├── notFound.middleware.js
│   │   ├── requestLogger.middleware.js
│   │   └── uploads.middleware.js
│   ├── mocks/
│   ├── models/
│   │   └── fileMetadata.schema.js
│   ├── repositories/
│   ├── routes/
│   │   └── health.router.js
│   ├── services/
│   ├── utils/
│   ├── app.js
│   └── server.js
├── tests/
│   ├── setup/test.setup.js
│   ├── health.test.js
│   ├── logger.test.js
│   ├── mocks.test.js
│   ├── order.test.js
│   ├── routes.test.js
│   ├── swagger.test.js
│   ├── uploads.test.js
│   └── user.test.js
├── .dockerignore
├── .env
├── .env.example
├── .env.production
├── .env.production.example
├── .env.test
├── .env.test.example
├── .gitignore
├── Dockerfile
├── package.json
├── package-lock.json
└── README.md
```

> `.env`, `.env.test` y `.env.production` contienen valores reales y no deben subirse al repositorio.

---

# Instalación local

```bash
git clone https://github.com/terry2315/shipnow-api.git
cd shipnow-api
npm install
```

Crear `.env` desde `.env.example`:

```env
NODE_ENV=development
PORT=8080
MONGODB_URI=your_mongodb_connection_string
LOG_LEVEL=debug
```

Ejecutar:

```bash
npm run dev
```

---

# Variables de entorno

ShipNow diferencia:

```text
development
test
production
```

Variables:

```text
NODE_ENV
PORT
MONGODB_URI
LOG_LEVEL
```

## Development

Archivo real:

```text
.env
```

Ejemplo versionable:

```text
.env.example
```

## Test

Archivo real:

```text
.env.test
```

Ejemplo versionable:

```text
.env.test.example
```

Ejemplo:

```env
NODE_ENV=test
PORT=8081
MONGODB_URI=your_testing_mongodb_connection_string
LOG_LEVEL=debug
```

## Production

Las variables se reciben externamente.

Archivo utilizado localmente para Docker:

```text
.env.production
```

Ejemplo versionable:

```text
.env.production.example
```

Ejemplo:

```env
NODE_ENV=production
PORT=8080
MONGODB_URI=your_production_mongodb_connection_string
LOG_LEVEL=info
```

`.env.production` no se copia dentro de la imagen Docker.

## Validación temprana

`src/config/env.config.js` valida la configuración al arrancar.

Se comprueba:

```text
NODE_ENV
PORT
MONGODB_URI
LOG_LEVEL
```

`PORT` debe ser un entero entre `1` y `65535`.

Entornos permitidos:

```text
development
test
production
```

Niveles permitidos:

```text
fatal
error
warning
info
http
debug
```

Si falta una variable crítica la aplicación no inicia.

Ejemplo verificado:

```text
Error: [ENV] MONGODB_URI es una variable obligatoria
```

---

# Módulo 1 — Arquitectura profesional

Arquitectura:

```text
Controller → Service → Repository
```

## Controller

- recibe la request;
- extrae params, query y body;
- invoca Services;
- devuelve la respuesta HTTP;
- no accede directamente a Mongoose.

## Service

- validaciones;
- reglas de negocio;
- comprobación de entidades;
- relaciones;
- estados;
- prioridades;
- errores del dominio.

## Repository

- acceso a MongoDB/Mongoose;
- `find`;
- `findById`;
- `findByIdAndUpdate`;
- `findByIdAndDelete`;
- `countDocuments`;
- `populate`;
- `sort`;
- `skip`;
- `limit`;
- `lean`.

## Roles

```javascript
export const ROLES = Object.freeze({
    ADMIN: 'admin',
    USER: 'user',
    COURIER: 'courier'
});
```

## Endpoints principales

```text
Users
POST    /api/users
GET     /api/users
GET     /api/users/:uid
PATCH   /api/users/:uid
DELETE  /api/users/:uid

Products
POST    /api/products
GET     /api/products
GET     /api/products/:pid
PATCH   /api/products/:pid
DELETE  /api/products/:pid

Stores
POST    /api/stores
GET     /api/stores
GET     /api/stores/:sid
PATCH   /api/stores/:sid
DELETE  /api/stores/:sid

Orders
POST    /api/orders
GET     /api/orders
GET     /api/orders/:oid
PATCH   /api/orders/:oid
DELETE  /api/orders/:oid
```

---

# Módulo 2 — Mocking y seed

Mocks:

```text
GET /api/mocks/users?qty=3
GET /api/mocks/couriers?qty=3
GET /api/mocks/orders?qty=3
GET /api/mocks/deliveries?qty=3
```

Seed:

```http
POST /api/mocks/seed?qty=3
```

`qty`:

```text
mínimo: 1
máximo: 100
default: 10
```

Relaciones:

```text
Store.owner      → User
Order.customer   → User
Order.store      → Store
Delivery.order   → Order
Delivery.courier → User con role courier
```

Los passwords mock persistidos se hashean con bcrypt.

---

# Módulo 3 — Errores centralizados

Flujo:

```text
Service
  ↓
createError(...)
  ↓
asyncHandler
  ↓
errorHandler
  ↓
HTTP Response
```

Errores principales:

```text
INVALID_DATA
INVALID_ID
USER_NOT_FOUND
USER_ALREADY_EXISTS
PRODUCT_NOT_FOUND
STORE_NOT_FOUND
ORDER_NOT_FOUND
INVALID_ORDER_STATUS
INVALID_ORDER_PRIORITY
INVALID_MOCK_QUANTITY
MOCK_SEED_FAILED
ROUTE_NOT_FOUND
INTERNAL_SERVER_ERROR
FILE_REQUIRED
FILE_TYPE_INVALID
FILE_TOO_LARGE
FILE_FIELD_INVALID
DOCUMENT_TYPE_INVALID
FILE_SAVE_FAILED
```

Formato:

```json
{
  "status": "error",
  "code": "INVALID_DATA",
  "message": "Los datos proporcionados son inválidos",
  "details": {}
}
```

---

# Módulo 4 — Logging

Niveles Winston:

```javascript
const levels = {
    fatal: 0,
    error: 1,
    warning: 2,
    info: 3,
    http: 4,
    debug: 5
};
```

El nivel se controla mediante:

```javascript
env.LOG_LEVEL
```

Development:

```env
LOG_LEVEL=debug
```

Production:

```env
LOG_LEVEL=info
```

`winston-daily-rotate-file` persiste errores en:

```text
logs/error-YYYY-MM-DD.log
```

El request logger registra:

```text
método
ruta
status
duración
```

`GET /api/logger-test` existe en development/test y está deshabilitado en production.

---

# Módulo 5 — Swagger / OpenAPI

Swagger:

```text
http://localhost:8080/api/docs/
```

OpenAPI:

```text
3.0.3
```

Configuración:

```text
src/config/swagger.config.js
```

Schemas reutilizables:

```text
User
Store
OrderItem
Order
Delivery
FileMetadata
ErrorResponse
SuccessResponse
MockSeedResult
```

## Swagger por entorno

Development/Test:

```text
Users
Orders
Uploads
Mocks
Logger
```

Production:

```text
Users
Orders
Uploads
```

En production no se incluyen:

```text
mocks.swagger.js
logger.swagger.js
```

Swagger permanece disponible para probar la API desplegada.

---

# Módulo 6 — Testing funcional

Stack:

```text
Mocha
Chai
Supertest
Cross-env
Mongoose
```

Script:

```json
"test": "cross-env NODE_ENV=test mocha --file tests/setup/test.setup.js "tests/**/*.test.js" --timeout 10000"
```

Ejecutar:

```bash
npm test
```

La base de pruebas es independiente y debe contener `test` en su nombre.

El setup:

```text
NODE_ENV=test
      ↓
MongoDB de testing
      ↓
validación del nombre de DB
      ↓
limpieza
      ↓
tests
      ↓
limpieza
      ↓
disconnect
```

Resultado histórico al cerrar el Módulo 6:

```text
20 passing
0 failing
```

---

# Módulo 7 — Uploads con Multer

Objetivo:

```text
User  → Document
Order → Proof
```

Los archivos binarios se guardan fuera de MongoDB. MongoDB conserva metadatos.

## Límites

```text
Máximo: 5 MB
MIME:
- application/pdf
- image/jpeg
- image/png
```

## Organización

```text
uploads/
├── users/documents/
├── orders/proofs/
└── test/
```

## Endpoints

Documento:

```http
POST /api/users/:uid/documents
```

Campos:

```text
document
documentType
```

Tipos:

```text
identity
passport
driver_license
```

Proof:

```http
POST /api/orders/:oid/proofs
```

Campo:

```text
proof
```

## Metadata

```text
originalName
filename
path
mimeType
size
documentType
uploadedAt
```

## Cleanup

Si falla una validación posterior a Multer:

```text
archivo creado
  ↓
Service detecta error
  ↓
removeUploadedFile()
  ↓
archivo eliminado
```

## Errores de Multer

```text
LIMIT_FILE_SIZE       → FILE_TOO_LARGE
LIMIT_UNEXPECTED_FILE → FILE_FIELD_INVALID
MISSING_FIELD_NAME    → FILE_FIELD_INVALID
```

## Correcciones finales del Módulo 7

Se incorporaron tests automáticos para:

```text
archivo superior a 5 MB → 413 FILE_TOO_LARGE
campo multipart erróneo → 400 FILE_FIELD_INVALID
```

Resultado al cerrar el Módulo 7:

```text
31 passing
0 failing
```

---

# Módulo 8 — Performance, escalabilidad y Docker

## Objetivo

Preparar ShipNow para producción mediante:

- consultas controladas;
- paginación;
- límites estrictos;
- configuración por entorno;
- validación temprana;
- health check;
- criterio de endpoints internos;
- Docker;
- documentación de persistencia y archivos sensibles.

---

## Performance — Users

```http
GET /api/users?page=1&limit=10
```

Reglas:

```text
page >= 1
limit >= 1
limit <= 100
page default = 1
limit default = 10
```

Respuesta:

```json
{
  "status": "success",
  "payload": [],
  "pagination": {
    "total": 0,
    "page": 1,
    "limit": 10,
    "totalPages": 0
  }
}
```

El Repository utiliza:

```text
sort
skip
limit
lean
countDocuments
```

y excluye password.

Ejemplos inválidos:

```text
page=0
limit=101
```

Resultado:

```text
400 INVALID_DATA
```

---

## Performance — Orders

```http
GET /api/orders?page=1&limit=10
```

Usa las mismas reglas de `page` y `limit`.

El Repository aplica:

```text
sort
skip
limit
lean
countDocuments
```

Los `populate` limitan los campos:

```text
customer → firstName lastName email role
store    → name address isActive
```

---

## Deliveries

No existe actualmente un listado CRUD real independiente de Deliveries.

El endpoint existente es:

```http
GET /api/mocks/deliveries?qty=10
```

y `qty` está limitado a `1–100`.

No se creó un CRUD ficticio para cumplir la consigna.

---

## Uploads y performance

Se conserva:

```text
5 MB máximo
PDF / JPEG / PNG
errores centralizados
metadata en MongoDB
binarios fuera de MongoDB
```

`uploads/` está excluido de Git y Docker.

El filesystem del contenedor no se considera almacenamiento permanente.

---

## Health check

```http
GET /api/health
```

Ejemplo:

```json
{
  "status": "success",
  "environment": "production",
  "uptime": 36.3,
  "timestamp": "2026-11-21T16:34:51.661Z"
}
```

No expone:

```text
MONGODB_URI
passwords
secrets
credenciales
```

Test:

```text
tests/health.test.js
```

---

## Endpoints por entorno

| Endpoint | Development | Test | Production |
|---|---:|---:|---:|
| `/api/health` | ✅ | ✅ | ✅ |
| `/api/docs/` | ✅ | ✅ | ✅ |
| `/api/mocks/*` | ✅ | ✅ | ❌ |
| `/api/logger-test` | ✅ | ✅ | ❌ |
| Endpoints de negocio | ✅ | ✅ | ✅ |

En production:

```text
GET /api/mocks/users → 404 ROUTE_NOT_FOUND
GET /api/logger-test → 404 ROUTE_NOT_FOUND
```

---

# Docker

## Dockerfile

```dockerfile
FROM node:26-bookworm-slim

WORKDIR /app

COPY package*.json ./

RUN npm ci --omit=dev

COPY --chown=node:node src ./src

RUN mkdir -p logs uploads && chown -R node:node logs uploads

USER node

EXPOSE 8080

CMD ["npm", "start"]
```

Script:

```json
"start": "node src/server.js"
```

## `.dockerignore`

```dockerignore
node_modules

.env
.env.test
.env.production

.git
.gitignore

logs
uploads
coverage

tmp
temp

tests

npm-debug.log
*.log
```

---

## Build

```bash
docker build -t shipnow-api .
```

Imagen:

```text
shipnow-api:latest
```

## Run

```bash
docker run --rm --name shipnow-api -p 8080:8080 --env-file .env.production shipnow-api
```

Validaciones realizadas dentro del contenedor:

```text
GET /api/health                    → 200
GET /api/users?page=1&limit=10     → 200
GET /api/docs/                     → Swagger disponible
GET /api/mocks/users               → 404 ROUTE_NOT_FOUND
GET /api/logger-test               → 404 ROUTE_NOT_FOUND
```

MongoDB conectó correctamente desde el contenedor.

---

## Persistencia de logs y uploads

Con `--rm`, el filesystem del contenedor desaparece al eliminar el contenedor.

Para persistencia local con Docker pueden usarse volúmenes:

```bash
docker run --rm   --name shipnow-api   -p 8080:8080   --env-file .env.production   -v shipnow_logs:/app/logs   -v shipnow_uploads:/app/uploads   shipnow-api
```

Para una producción real se recomienda almacenamiento persistente administrado o almacenamiento de objetos externo.

---

# Seguridad de archivos

`.gitignore` debe incluir:

```gitignore
node_modules

.env
.env.test
.env.production

logs/
uploads/
coverage/

npm-debug.log
*.log
```

Sí se versionan:

```text
.env.example
.env.test.example
.env.production.example
```

No usar un patrón que ignore indiscriminadamente todos los `.env.*` sin excepciones.

---

# Resultado actual de testing

```bash
npm test
```

Resultado verificado después del Módulo 8:

```text
32 passing
0 failing
```

Cobertura funcional actual:

```text
Health
Logger
Mocks
Orders
Global Routes
Swagger
Uploads
Users
```

Últimas incorporaciones:

```text
Health seguro                         → 200
FILE_TOO_LARGE (>5 MB)               → 413
FILE_FIELD_INVALID                    → 400
Users paginados                       → 200
Orders paginados                      → 200
Ruta inexistente                      → 404 ROUTE_NOT_FOUND
```

---

# Checklist Módulo 8

## Performance

- [x] Users paginado.
- [x] Orders paginado.
- [x] `page` validado.
- [x] `limit` validado.
- [x] `limit` máximo `100`.
- [x] `skip()` y `limit()`.
- [x] `countDocuments()`.
- [x] `lean()`.
- [x] Password excluido.
- [x] Populate de Orders con campos necesarios.
- [x] Mocks con `qty` máximo `100`.
- [x] Deliveries mock controlado.
- [x] Uploads máximo `5 MB`.
- [x] MIME restringido.
- [x] Errores de uploads centralizados.
- [x] `uploads/` fuera del repositorio.

## Producción

- [x] `development`.
- [x] `test`.
- [x] `production`.
- [x] `.env.example`.
- [x] `.env.test.example`.
- [x] `.env.production.example`.
- [x] `NODE_ENV`.
- [x] `PORT`.
- [x] `MONGODB_URI`.
- [x] `LOG_LEVEL`.
- [x] Validación temprana.
- [x] Fallo claro por `MONGODB_URI` faltante.
- [x] Winston usa `LOG_LEVEL`.
- [x] `/api/health`.
- [x] Health sin secretos.
- [x] Mocks deshabilitados en production.
- [x] Logger Test deshabilitado en production.
- [x] Swagger disponible en production.
- [x] Swagger oculta Mocks/Logger en production.

## Docker

- [x] `Dockerfile`.
- [x] `WORKDIR`.
- [x] `npm ci --omit=dev`.
- [x] Código copiado.
- [x] Usuario `node`.
- [x] Puerto `8080`.
- [x] `npm start`.
- [x] `.dockerignore`.
- [x] `.env` excluido.
- [x] `.env.test` excluido.
- [x] `.env.production` excluido.
- [x] `.git` excluido.
- [x] logs excluidos.
- [x] uploads excluidos.
- [x] coverage excluido.
- [x] Imagen construida.
- [x] Contenedor ejecutado.
- [x] Variables externas mediante `--env-file`.
- [x] MongoDB funcionando desde Docker.
- [x] Health probado.
- [x] Users probado.
- [x] Swagger probado.
- [x] Mocks probado como `404`.
- [x] Logger Test probado como `404`.
- [x] Criterio de persistencia documentado.

## Testing

- [x] `health.test.js`.
- [x] `status: "success"`.
- [x] Health no expone secretos.
- [x] `32 passing`.
- [x] `0 failing`.

---

# Comandos principales

Development:

```bash
npm run dev
```

Tests:

```bash
npm test
```

Build Docker:

```bash
docker build -t shipnow-api .
```

Run Docker:

```bash
docker run --rm --name shipnow-api -p 8080:8080 --env-file .env.production shipnow-api
```

Ver contenedores:

```bash
docker ps
```

Detener:

```bash
docker stop shipnow-api
```

---

# URLs

```text
API
http://localhost:8080

Health
http://localhost:8080/api/health

Swagger
http://localhost:8080/api/docs/

Users
http://localhost:8080/api/users?page=1&limit=10

Orders
http://localhost:8080/api/orders?page=1&limit=10
```

---

# Commits sugeridos

```bash
git commit -m "feat: complete module 1 layered architecture"
git commit -m "feat: complete module 2 mocking and seed system"
git commit -m "feat: complete module 3 centralized error handling"
git commit -m "feat: complete module 4 logging and monitoring"
git commit -m "feat: complete module 5 swagger api documentation"
git commit -m "feat: complete module 6 functional testing"
git commit -m "feat: complete module 7 file uploads and proofs"
git commit -m "feat: complete module 8 performance production and docker"
```

---

# Autor

**Terry Leoner Guzman Porras**

GitHub:

```text
https://github.com/terry2315
```

---

# Curso

Proyecto desarrollado como parte de la formación Backend de Coderhouse.

Incluye las pre-entregas de los módulos **1, 2, 3, 4, 5, 6, 7 y 8** de ShipNow API.
