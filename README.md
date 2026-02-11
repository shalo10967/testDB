# testDB Monorepo

Monorepo con app React Native (testDB, React Native CLI + atomic design) y backend Spring Boot.

## Estructura

- `apps/mobile` — App React Native CLI (atomic design)
- `apps/backend` — API Spring Boot (auth, usuarios, recursos, reservas, MongoDB)

## Requisitos

- Node.js 18+
- Java 17+
- npm 9+

## Desarrollo

**1. MongoDB (Docker)**

Desde la raíz del repo:

```bash
docker compose up -d
```

MongoDB queda en `localhost:27017`. La base `testdb` se crea al usar el backend.

Parar: `docker compose down`. Los datos se conservan en el volumen `testdb-mongo-data`.

**2. Backend**

```bash
cd apps/backend && ./mvnw spring-boot:run
```

Si no tienes Maven wrapper: `mvn -N wrapper:wrapper` dentro de `apps/backend`, luego `./mvnw spring-boot:run`.

API en `http://localhost:8080`.

### API / Endpoints

Todos los endpoints de autenticación y de recursos/reservas requieren JWT en el header `Authorization: Bearer <token>`, salvo login y register.

**Autenticación** (`/api/auth`)

| Método | Ruta | Descripción |
|--------|------|-------------|
| `POST` | `/api/auth/login` | Inicio de sesión. Body: `{ "email", "password" }`. Devuelve `{ "token", "userId", "email", "name" }`. |
| `POST` | `/api/auth/register` | Registro. Body: `{ "email", "password", "name", "dateOfBirth" }` (dateOfBirth en formato `yyyy-MM-dd`). Devuelve el mismo objeto que login. |

**Usuario actual** (`/api/me`)

| Método | Ruta | Descripción |
|--------|------|-------------|
| `GET` | `/api/me` | Datos del usuario autenticado: `userId`, `email`, `name`, `dateOfBirth`. |

**Recursos** (`/api/resources`)

| Método | Ruta | Descripción |
|--------|------|-------------|
| `GET` | `/api/resources` | Lista de recursos (salas, computadores, vehículos). Query opcional: `?search=<texto>`. |
| `GET` | `/api/resources/{id}` | Detalle de un recurso por ID. |
| `POST` | `/api/resources` | Crear recurso (body: `name`, `type`, `enabled`). |

**Reservas**

| Método | Ruta | Descripción |
|--------|------|-------------|
| `GET` | `/api/reservations` | Reservas del usuario actual (activas primero, luego canceladas; ordenadas por fecha descendente). |
| `GET` | `/api/resources/{resourceId}/reservations` | Historial de reservas de un recurso (todas, por fecha descendente). |
| `GET` | `/api/resources/{resourceId}/available-slots` | Franjas libres de 30 min. Query: `from` y `to` en ISO-8601. |
| `POST` | `/api/reservations` | Crear reserva. Body: `{ "resourceId", "startAt", "endAt" }` (ISO-8601). Comprueba que no se solapen con otras activas. |
| `PATCH` | `/api/reservations/{id}/cancel` | Cancelar una reserva (solo el titular). La reserva pasa a estado CANCELLED. |

**App móvil**

```bash
cd apps/mobile && npm install && npm start
```

En otra terminal: `npm run android` o `npm run ios`. En dispositivo físico, cambia `API_BASE` en `src/lib/api.ts` por la IP de tu máquina.

**Pruebas unitarias (front)**

En `apps/mobile` las pruebas están en Jest (`src/lib/__tests__/`): login, registro, creación de reservas y lógica de solapamientos. Ejecución: `cd apps/mobile && npm test`. Las pruebas unitarias se han creado con ayuda de IA.

**Reservas (backend)**

- Recursos: salas, computadores, vehículos (colección `resources`). Al arrancar se crean 6 recursos de ejemplo.
- Reservas: colección `reservations` con `resourceId`, `userId`, `startAt`, `endAt`, `status` (ACTIVE/CANCELLED). Se evitan solapamientos. Ver tabla de endpoints más arriba para la API completa.
