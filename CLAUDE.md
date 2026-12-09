# CLAUDE.md — Team Tasks

> **Reminder:** every user-visible change must also update `docs/knowledge-base/` (edit the affected article, or add a new article for a new feature, and list it in `docs/knowledge-base/README.md`).

## 1. Layout
Monorepo with `client/` (React+Vite) and `server/` (Express+Prisma) packages at the root.
- Server modules live under `server/src/modules/<module>/` (router → controller → service).
- Request bodies and query strings are checked with zod schemas in `<module>.schema.ts`.
- Shared server code lives in `server/src/common/`; Prisma client and token helpers in `server/src/lib/`.
- Client pages under `client/src/pages/`, API clients under `client/src/api/`, shared UI under `client/src/components/`.

## 2. API rules
- Single-item and write responses use `sendOk(res, data)`: `{ "success": true, "data": ... }`.
- **Every list endpoint** uses `paginate()` from `server/src/common/pagination.ts` and `sendPage(res, result)`: `{ "success": true, "data": [...], "page", "pageSize", "total" }`. Query schemas extend `paginationQuerySchema`. Never write your own skip/take.
- Errors: throw `AppError` (`server/src/common/errors/AppError.ts`); the error middleware turns it into `{ "success": false, "error": { "code", "message" } }`.
- Never call Prisma from a controller; only services use `prisma`.
- Never return `passwordHash`: user queries use an explicit `select`.

## 3. Auth and roles
- Every router except `/api/auth/register` and `/api/auth/login` starts with `router.use(authenticate)` (`server/src/common/middleware/auth.ts`).
- Admin-only routes add `requireRole(Role.ADMIN)` on the route, not inside the service.
- The signed-in user is `req.user` (`AuthenticatedRequest`); take the user id from it, never from the request body.
- Roles are the `Role` enum in `schema.prisma` (`ADMIN`, `MEMBER`). New roles need a migration.

## 4. Database rules
- Every change to `server/prisma/schema.prisma` needs a new migration folder in `server/prisma/migrations/`.
- Folder name: `<yyyyMMddHHmmss>_<snake_case_name>/migration.sql`, written by hand in the same style as the existing ones.
- Never edit an old migration.
- Enum fields are native Prisma enums.
- Add an `@@index` for every foreign key column that is filtered on.

## 5. Client rules
- Calls go through `client/src/api/client.ts` (axios, base `/api`, adds the bearer token), one file per module.
- Shared types live in `client/src/types.ts`. Paged responses use `PagedResponse<T>`.
- Pages that need a login are children of `ProtectedRoute`; read the user with `useAuth()`.
- Show API errors with `<ErrorMessage>` and `errorMessage(err)`. Lists use `<Pagination>`.
- Lint runs with `--max-warnings 0`: list every `useEffect` dependency.
