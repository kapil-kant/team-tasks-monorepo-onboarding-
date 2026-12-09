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

## 6. Notifications
- Create a notification only from a **service**, with `createNotification(userId, type, message)` from `server/src/modules/notifications/notifications.service.ts`. Never from a controller or router.
- Never notify the person who caused the event (an author is not notified about their own comment).
- Add the new value to the `NotificationType` enum and write a migration for it.
- Reading or changing a notification always filters by `req.user.userId`; a foreign id must look like "not found".
- New user-facing events must be listed in `docs/knowledge-base/notifications.md`.

## 7. Dates and times
- A calendar day with no time (holiday, birthday) is `DateTime @db.Date` and is compared in UTC. A moment in time is a plain `DateTime`.
- Year filters use a half-open range: `gte` 1 January, `lt` 1 January of the next year.
- The client shows dates with `toLocaleDateString()`; it never builds a date by hand.

## 8. Reference data (departments, designations, holidays)
- Names are unique; the service checks first and throws `AppError.conflict`, and the unique index is the backstop.
- Reads are open to every signed-in user; create, rename and delete need `requireRole(Role.ADMIN)`.
- Deleting reference data never deletes people: the foreign key is `onDelete: SetNull`.
- Lists are ordered (names A–Z, designations by level then name, holidays by date).

## 9. Health and dashboard
- `GET /api/health` is the only route without `authenticate`. Do not add data to it.
- Dashboard numbers come from one `Promise.all` of `count` / `groupBy` queries in `dashboard.service.ts`; never load rows to count them in memory.

## 10. Admin screens (client)
- Screens only admins may use are added to the menu inside `isAdmin`, and the server route also has `requireRole`. The menu check is a convenience, not security.
- A form that creates something shows the API error with `<ErrorMessage>` and keeps what the user typed.
- Delete buttons remove the item from local state after the API call succeeds.

## 11. Definition of done
1. Server: schema + hand-written migration (if the schema changed), zod schema, router → controller → service.
2. Client: `types.ts`, an `api/` file, the page or component, the menu entry.
3. `docs/knowledge-base/`: the article and its row in the README table.
4. `npx tsc --noEmit` passes in `server/` and `client/`; `npm run lint` in `client/` has no warnings.
5. Nothing in the change that the issue did not ask for.
