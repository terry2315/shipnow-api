# ShipNow API

API REST desarrollada con **Node.js, Express, MongoDB y Mongoose**, organizada mediante una arquitectura profesional por capas y preparada para ejecución local, testing y despliegue mediante Docker.

El proyecto integra:

- arquitectura por capas;
- CRUD de entidades principales;
- deliveries y tracking;
- manejo centralizado de errores;
- mocking y seed;
- logging con Winston;
- documentación Swagger / OpenAPI;
- uploads con Multer;
- paginación;
- testing funcional;
- configuración por entornos;
- health checks;
- Docker multi-stage;
- Docker Compose con MongoDB.

---

# Arquitectura

ShipNow utiliza el flujo:

```text
Router
  ↓
Controller
  ↓
Service
  ↓
Repository
  ↓
Model
  ↓
MongoDB
```

Responsabilidades principales:

```text
Router
└── define endpoints y middlewares

Controller
└── recibe request y genera response HTTP

Service
├── validaciones
├── reglas de negocio
├── estados
├── relaciones
└── errores del dominio

Repository
├── consultas
├── persistencia
├── populate
├── paginación
└── acceso exclusivo a Mongoose

Model
└── definición de schemas MongoDB
```

Los Controllers no acceden directamente a Mongoose ni a Models.

---

# Tecnologías

- Node.js
- Express
- MongoDB
- Mongoose
- JavaScript ES Modules
- dotenv
- bcrypt
- `@faker-js/faker`
- Winston
- Multer
- Swagger / OpenAPI 3.0.3
- `swagger-jsdoc`
- `swagger-ui-express`
- Mocha
- Chai
- Supertest
- Cross-env
- Nodemon
- Docker
- Docker Compose

---

# Estructura principal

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
│   │   ├── delivery.constants.js
│   │   ├── order.constants.js
│   │   ├── product.constants.js
│   │   ├── roles.constants.js
│   │   └── uploads.constants.js
│   ├── controllers/
│   │   ├── delivery.controller.js
│   │   └── ...
│   ├── docs/
│   │   ├── components.swagger.js
│   │   ├── deliveries.swagger.js
│   │   ├── health.swagger.js
│   │   ├── logger.swagger.js
│   │   ├── mocks.swagger.js
│   │   ├── uploads.swagger.js
│   │   ├── users.swagger.js
│   │   └── order/orders.swagger.js
│   ├── errors/
│   │   └── errorDictionary.js
│   ├── middlewares/
│   │   ├── errorHandler.middleware.js
│   │   ├── notFound.middleware.js
│   │   ├── requestLogger.middleware.js
│   │   └── uploads.middleware.js
│   ├── mocks/
│   ├── models/
│   │   ├── delivery.model.js
│   │   ├── fileMetadata.schema.js
│   │   └── ...
│   ├── repositories/
│   │   ├── delivery.repository.js
│   │   └── ...
│   ├── routes/
│   │   ├── delivery.router.js
│   │   ├── health.router.js
│   │   └── ...
│   ├── services/
│   │   ├── delivery.service.js
│   │   └── ...
│   ├── utils/
│   │   ├── createError.js
│   │   ├── delivery.utils.js
│   │   ├── validateId.js
│   │   └── ...
│   ├── app.js
│   └── server.js
├── tests/
│   ├── setup/test.setup.js
│   ├── delivery.test.js
│   ├── health.test.js
│   ├── logger.test.js
│   ├── mocks.test.js
│   ├── order.test.js
│   ├── routes.test.js
│   ├── swagger.test.js
│   ├── uploads.test.js
│   └── user.test.js
├── .dockerignore
├── .env.example
├── .env.production.example
├── .env.test.example
├── .gitignore
├── Dockerfile
├── docker-compose.yml
├── package.json
├── package-lock.json
└── README.md
```

Los archivos `.env`, `.env.test` y `.env.production` contienen valores locales y no deben versionarse.

---

# Instalación local

Clonar el proyecto:

```bash
git clone https://github.com/terry2315/shipnow-api.git
cd shipnow-api
```

Instalar dependencias:

```bash
npm install
```

Crear `.env` tomando como referencia `.env.example`:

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

API:

```text
http://localhost:8080
```

---

# Variables de entorno

ShipNow soporta tres entornos:

```text
development
test
production
```

Variables utilizadas:

```text
NODE_ENV
PORT
MONGODB_URI
LOG_LEVEL
```

## Development

```env
NODE_ENV=development
PORT=8080
MONGODB_URI=your_development_database
LOG_LEVEL=debug
```

## Test

```env
NODE_ENV=test
PORT=8081
MONGODB_URI=your_test_database
LOG_LEVEL=debug
```

La base de datos utilizada por testing debe ser independiente.

## Production

```env
NODE_ENV=production
PORT=8080
MONGODB_URI=your_production_database
LOG_LEVEL=info
```

En producción las variables se suministran externamente.

`src/config/env.config.js` realiza validación temprana. Si falta una variable crítica, la aplicación no inicia.

Ejemplo:

```text
Error: [ENV] MONGODB_URI es una variable obligatoria
```

---

# Roles

```javascript
export const ROLES = Object.freeze({
    ADMIN: 'admin',
    USER: 'user',
    COURIER: 'courier'
});
```

Los valores de dominio se centralizan mediante constantes.

También se utilizan:

```text
ORDER_STATUS
ORDER_PRIORITY
DELIVERY_STATUS
PRODUCT_STATUS
```

---

# Endpoints principales

## Users

```http
POST    /api/users
GET     /api/users
GET     /api/users/:uid
PATCH   /api/users/:uid
DELETE  /api/users/:uid
```

Listado paginado:

```http
GET /api/users?page=1&limit=10
```

Reglas:

```text
page >= 1
1 <= limit <= 100
page default = 1
limit default = 10
```

---

## Products

```http
POST    /api/products
GET     /api/products
GET     /api/products/:pid
PATCH   /api/products/:pid
DELETE  /api/products/:pid
```

---

## Stores

```http
POST    /api/stores
GET     /api/stores
GET     /api/stores/:sid
PATCH   /api/stores/:sid
DELETE  /api/stores/:sid
```

---

# Orders

```http
POST    /api/orders
GET     /api/orders
GET     /api/orders/:oid
PATCH   /api/orders/:oid
DELETE  /api/orders/:oid
```

Listado paginado:

```http
GET /api/orders?page=1&limit=10
```

Estados:

```text
created
assigned
picked_up
in_transit
delivered
cancelled
```

Prioridades:

```text
normal
high
```

El Repository utiliza consultas controladas con:

```text
sort
skip
limit
lean
countDocuments
populate
```

---

# Deliveries

ShipNow posee un CRUD real de entregas independiente de los mocks.

Endpoints:

```http
POST    /api/deliveries
GET     /api/deliveries
GET     /api/deliveries/:did
PATCH   /api/deliveries/:did
DELETE  /api/deliveries/:did
```

Listado paginado:

```http
GET /api/deliveries?page=1&limit=10
```

Cada Order puede tener una única Delivery.

Crear:

```json
{
  "order": "ORDER_ID"
}
```

Resultado inicial:

```text
status = pending
```

También puede asignarse un courier.

---

# Delivery Tracking

Endpoint:

```http
GET /api/deliveries/:did/tracking
```

Flujo permitido:

```text
pending
  ↓
assigned
  ↓
picked_up
  ↓
in_transit
  ↓
delivered
```

También puede terminar en:

```text
cancelled
```

El historial conserva cada transición:

```text
trackingHistory
├── status
├── timestamp
└── note
```

Fechas importantes:

```text
assignedAt
pickedUpAt
deliveredAt
```

Ejemplo conceptual:

```json
{
  "status": "success",
  "payload": {
    "status": "delivered",
    "trackingHistory": [
      { "status": "pending" },
      { "status": "assigned" },
      { "status": "picked_up" },
      { "status": "in_transit" },
      { "status": "delivered" }
    ]
  }
}
```

Las transiciones inválidas producen errores controlados.

---

# Mocking y seed

Endpoints disponibles en `development` y `test`:

```http
GET  /api/mocks/users?qty=10
GET  /api/mocks/couriers?qty=10
GET  /api/mocks/orders?qty=10
GET  /api/mocks/deliveries?qty=10
POST /api/mocks/seed?qty=10
```

Reglas:

```text
qty mínimo = 1
qty máximo = 100
qty default = 10
```

Relaciones generadas:

```text
Store.owner      → User
Order.customer   → User
Order.store      → Store
Delivery.order   → Order
Delivery.courier → User con role courier
```

Los passwords persistidos mediante mocks son hasheados con bcrypt.

En `production`, los endpoints de mocks están deshabilitados.

---

# Manejo centralizado de errores

Flujo:

```text
Service
  ↓
createError()
  ↓
asyncHandler
  ↓
errorHandler
  ↓
HTTP Response
```

Formato estándar:

```json
{
  "status": "error",
  "code": "INVALID_DATA",
  "message": "Los datos proporcionados son inválidos",
  "details": {}
}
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

DELIVERY_NOT_FOUND
DELIVERY_ALREADY_EXISTS
INVALID_DELIVERY_STATUS
INVALID_DELIVERY_STATUS_TRANSITION

INVALID_MOCK_QUANTITY
MOCK_SEED_FAILED

FILE_REQUIRED
FILE_TYPE_INVALID
FILE_TOO_LARGE
FILE_FIELD_INVALID
DOCUMENT_TYPE_INVALID
FILE_SAVE_FAILED

ROUTE_NOT_FOUND
INTERNAL_SERVER_ERROR
```

---

# Logging con Winston

Niveles:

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

```env
LOG_LEVEL=debug
```

En producción:

```env
LOG_LEVEL=info
```

Winston escribe:

```text
logs/error.log
logs/combined.log
```

`error.log` almacena errores.

`combined.log` almacena los eventos según el `LOG_LEVEL` configurado.

La salida por consola de Winston está habilitada únicamente en:

```text
development
```

El request logger registra:

```text
método
ruta
status
duración
```

Endpoint interno:

```http
GET /api/logger-test
```

Está disponible en `development/test` y deshabilitado en `production`.

---

# Swagger / OpenAPI

Documentación:

```text
http://localhost:8080/api/docs/
```

Versión:

```text
OpenAPI 3.0.3
```

Documentación pública:

```text
Users
Orders
Deliveries
Tracking
Uploads
Health
```

Documentación interna disponible únicamente fuera de producción:

```text
Mocks
Logger
```

Schemas reutilizables principales:

```text
FileMetadata
User
Store
OrderItem
Order
TrackingHistory
Delivery
DeliveryTracking
Pagination
ErrorResponse
SuccessResponse
DeliverySuccessResponse
MockSeedResult
```

Swagger permanece disponible en producción.

---

# Uploads con Multer

ShipNow permite almacenar:

```text
User  → Documents
Order → Proofs
```

Los archivos binarios se guardan en filesystem y MongoDB conserva únicamente metadata.

## Límites

```text
Máximo: 5 MB
```

MIME permitidos:

```text
application/pdf
image/jpeg
image/png
```

## Documentos de usuario

```http
POST /api/users/:uid/documents
```

Campos multipart:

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

## Comprobantes de pedidos

```http
POST /api/orders/:oid/proofs
```

Campo:

```text
proof
```

Metadata:

```text
originalName
filename
path
mimeType
size
documentType
uploadedAt
```

Si una validación falla después de que Multer escribió el archivo:

```text
archivo creado
  ↓
Service detecta error
  ↓
removeUploadedFile()
  ↓
archivo eliminado
```

Errores Multer:

```text
LIMIT_FILE_SIZE
→ FILE_TOO_LARGE

LIMIT_UNEXPECTED_FILE
→ FILE_FIELD_INVALID
```

---

# Health Check

Endpoint:

```http
GET /api/health
```

Ejemplo:

```json
{
  "status": "success",
  "environment": "production",
  "uptime": 1089.27,
  "timestamp": "2026-12-01T23:17:17.604Z"
}
```

No expone:

```text
MONGODB_URI
passwords
tokens
secrets
credenciales
```

---

# Comportamiento por entorno

| Endpoint | Development | Test | Production |
|---|---:|---:|---:|
| `/api/health` | ✅ | ✅ | ✅ |
| `/api/docs/` | ✅ | ✅ | ✅ |
| `/api/mocks/*` | ✅ | ✅ | ❌ |
| `/api/logger-test` | ✅ | ✅ | ❌ |
| Endpoints de negocio | ✅ | ✅ | ✅ |

Validado en producción:

```text
GET /api/mocks/users
→ 404 ROUTE_NOT_FOUND

GET /api/logger-test
→ 404 ROUTE_NOT_FOUND
```

---

# Testing funcional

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
"test": "cross-env NODE_ENV=test mocha --file tests/setup/test.setup.js \"tests/**/*.test.js\" --timeout 10000"
```

Ejecutar:

```bash
npm test
```

La base de datos de testing es independiente.

Flujo:

```text
NODE_ENV=test
  ↓
MongoDB de testing
  ↓
limpieza inicial
  ↓
tests
  ↓
limpieza final
  ↓
disconnect
```

## Resultado final verificado

```text
44 passing
0 failing
```

Suites:

```text
Deliveries API
Health API
Logger API
Mocks API
Orders API
Global Routes
Swagger Documentation
Uploads API
Users API
```

Total:

```text
9 suites funcionales
44 tests passing
```

La suite de Deliveries valida:

```text
creación
duplicados
paginación
get por ID
courier
pending → assigned
assigned → picked_up
picked_up → in_transit
in_transit → delivered
estado inválido
transición inválida
tracking completo
delete
DELIVERY_NOT_FOUND
```

---

# Reproducibilidad de testing

Las dependencias de testing están declaradas en `devDependencies`:

```text
cross-env
mocha
chai
supertest
```

Validación desde instalación limpia:

```bash
rm -rf node_modules
npm ci --include=dev
npm test
```

Resultado esperado actualmente:

```text
44 passing
0 failing
```

---

# Docker

ShipNow utiliza un Dockerfile multi-stage.

Arquitectura conceptual:

```text
Stage 1 — dependencies
├── package.json
├── package-lock.json
└── npm ci --omit=dev

Stage 2 — runner
├── node_modules producción
├── src/
├── logs/
├── uploads/
└── USER node
```

Dockerfile:

```dockerfile
FROM node:26-bookworm-slim AS dependencies

WORKDIR /app

COPY package*.json ./

RUN npm ci --omit=dev


FROM node:26-bookworm-slim AS runner

WORKDIR /app

COPY --from=dependencies /app/node_modules ./node_modules
COPY package*.json ./
COPY --chown=node:node src ./src

RUN mkdir -p logs uploads && chown -R node:node logs uploads

USER node

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD node -e "const port=process.env.PORT||8080; fetch('http://127.0.0.1:'+port+'/api/health').then(r=>{if(!r.ok)process.exit(1)}).catch(()=>process.exit(1))"

CMD ["npm", "start"]
```

La imagen:

- instala únicamente dependencias de producción;
- no contiene `.env`;
- no contiene tests;
- utiliza un usuario no-root;
- incorpora un healthcheck real contra `/api/health`.

---

# `.dockerignore`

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

# Docker Compose

El proyecto puede levantarse completamente con API + MongoDB:

```bash
docker compose up --build
```

Arquitectura:

```text
Docker Compose
│
├── shipnow-mongo
│   ├── MongoDB
│   ├── healthcheck
│   └── volumen persistente
│
└── shipnow-api
    ├── Node.js
    ├── NODE_ENV=production
    ├── depende de Mongo healthy
    ├── healthcheck
    ├── logs persistentes
    └── uploads persistentes
```

MongoDB dentro de la red Docker se accede mediante:

```text
mongodb://mongo:27017/shipnow
```

No mediante `localhost`.

---

# Docker Compose — Servicios

Configuración principal:

```yaml
services:
  mongo:
    image: mongo:8
    container_name: shipnow-mongo
    restart: unless-stopped
    ports:
      - "27017:27017"
    volumes:
      - shipnow_mongo_data:/data/db
    healthcheck:
      test: ["CMD", "mongosh", "--quiet", "--eval", "db.adminCommand('ping').ok"]
      interval: 10s
      timeout: 5s
      retries: 5
      start_period: 10s

  api:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: shipnow-api
    restart: unless-stopped
    ports:
      - "8080:8080"
    environment:
      NODE_ENV: production
      PORT: 8080
      MONGODB_URI: mongodb://mongo:27017/shipnow
      LOG_LEVEL: info
    depends_on:
      mongo:
        condition: service_healthy
```

La API solo inicia después de que MongoDB alcance estado `healthy`.

---

# Validación Docker realizada

Estado:

```bash
docker compose ps
```

Resultado validado:

```text
shipnow-api     Up (...) healthy
shipnow-mongo   Up (...) healthy
```

Health API:

```bash
curl http://localhost:8080/api/health
```

Respuesta validada:

```json
{
  "status": "success",
  "environment": "production",
  "uptime": 1089.27,
  "timestamp": "2026-12-01T23:17:17.604Z"
}
```

Health interno de Docker:

```bash
docker inspect --format='{{json .State.Health}}' shipnow-api
```

Resultado:

```text
Status: healthy
FailingStreak: 0
```

También se validó:

```text
/api/docs/          → disponible
/api/mocks/users    → 404 en production
/api/logger-test    → 404 en production
```

---

# Comandos Docker

Levantar:

```bash
docker compose up --build
```

Levantar en background:

```bash
docker compose up --build -d
```

Ver servicios:

```bash
docker compose ps
```

Ver logs:

```bash
docker compose logs
```

Detener:

```bash
docker compose down
```

Detener y eliminar volúmenes:

```bash
docker compose down -v
```

> `docker compose down -v` elimina también los datos persistidos en los volúmenes de MongoDB, logs y uploads.

---

# Persistencia

Docker Compose utiliza volúmenes:

```text
shipnow_mongo_data
shipnow_logs
shipnow_uploads
```

Esto permite conservar:

```text
MongoDB
logs
uploads
```

aunque los contenedores sean recreados.

---

# Seguridad de archivos

No deben versionarse:

```text
.env
.env.test
.env.production
logs/
uploads/
coverage/
node_modules/
*.log
```

Sí deben versionarse:

```text
.env.example
.env.test.example
.env.production.example
```

Nunca deben incluirse credenciales reales dentro del README.

---

# Auditoría arquitectónica

Se verificó que Routes y Controllers no acceden directamente a Mongoose:

```bash
grep -RIn "mongoose" src/routes src/controllers
```

Resultado:

```text
sin coincidencias
```

También:

```bash
grep -RIn "models/" src/routes src/controllers
```

Resultado:

```text
sin coincidencias
```

Y:

```bash
grep -RIn "repositories/" src/controllers
```

Resultado:

```text
sin coincidencias
```

Esto confirma el flujo:

```text
Router
→ Controller
→ Service
→ Repository
→ Model
→ MongoDB
```

---

# URLs principales

API:

```text
http://localhost:8080
```

Health:

```text
http://localhost:8080/api/health
```

Swagger:

```text
http://localhost:8080/api/docs/
```

Users:

```text
http://localhost:8080/api/users?page=1&limit=10
```

Orders:

```text
http://localhost:8080/api/orders?page=1&limit=10
```

Deliveries:

```text
http://localhost:8080/api/deliveries?page=1&limit=10
```

Tracking:

```text
http://localhost:8080/api/deliveries/:did/tracking
```

---

# Estado final del proyecto

```text
Arquitectura por capas                 ✅
Users CRUD                             ✅
Products CRUD                          ✅
Stores CRUD                            ✅
Orders CRUD                            ✅
Deliveries CRUD                        ✅
Delivery Tracking                      ✅
Mocks                                  ✅
Seed                                   ✅
Errores centralizados                  ✅
Winston                                ✅
error.log                              ✅
combined.log                           ✅
Swagger / OpenAPI                      ✅
Uploads Multer                         ✅
Paginación                             ✅
Health Check                           ✅
Configuración por entornos             ✅
Mocks deshabilitados en production     ✅
Logger Test deshabilitado production   ✅
Docker multi-stage                     ✅
Docker Compose                         ✅
MongoDB containerizado                 ✅
MongoDB healthcheck                    ✅
API healthcheck                        ✅
Volúmenes persistentes                 ✅
9 suites funcionales                   ✅
44 passing                             ✅
0 failing                              ✅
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

Proyecto desarrollado como parte de la formación Backend de **Coderhouse**.

ShipNow integra y consolida los contenidos trabajados en los módulos de arquitectura backend, mocking, manejo de errores, logging, documentación, testing, uploads, performance y despliegue con Docker.