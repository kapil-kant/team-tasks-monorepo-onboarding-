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

<!-- GENERATED BELOW -->

## 12. Module reference

One subsection per feature module. Each lists storage, endpoints, rules, screen and docs. Keep a module's subsection in step with its code.

### 12.1 Categories

Groups used to sort products, documents and announcements.

| Item | Value |
|---|---|
| Folder | `server/src/modules/categories/` |
| Model | `Category` (`server/prisma/schema.prisma`) |
| Scope | global list |
| Write access | admins only (`requireRole(Role.ADMIN)`) |
| Client page | `client/src/pages/CategoriesPage.tsx` |
| Help article | `docs/knowledge-base/categories.md` |

**Fields**

| Field | Type | Rule |
|---|---|---|
| `name` | string | required; max 100 characters; unique |
| `description` | text | optional; max 500 characters |
| `color` | string | optional; max 7 characters; added later (see section 15) |

**Endpoints**

| Method | Path | Who | Notes |
|---|---|---|---|
| GET | `/api/categories` | Any user | List, paginated; `search` filters |
| GET | `/api/categories/:id` | Any user | One category |
| POST | `/api/categories` | Admin | Create |
| PATCH | `/api/categories/:id` | Admin | Change some fields |
| DELETE | `/api/categories/:id` | Admin | Delete |

**Rules**

- Request bodies and query strings are checked by zod schemas in `categories.schema.ts`; update uses `.partial()` of the create schema.
- The list uses `paginate()` and `sendPage()`; `search` matches `name` (case-insensitive).
- `name` is unique: the service checks first and throws `AppError.conflict`; the unique index is the backstop.
- Reads are open to every signed-in user.

**Screen**

- `CategoriesPage` shows the list, a form built from `FIELDS` (`ResourceForm`), pagination and an empty state.
- The form and the Delete button show only for admins.
- Errors from the API show through `<ErrorMessage>`; the form keeps what the user typed when a save fails.

### 12.2 Tags

Free-form tags any signed-in user can add.

| Item | Value |
|---|---|
| Folder | `server/src/modules/tags/` |
| Model | `Tag` (`server/prisma/schema.prisma`) |
| Scope | global list |
| Write access | any signed-in user |
| Client page | `client/src/pages/TagsPage.tsx` |
| Help article | `docs/knowledge-base/tags.md` |

**Fields**

| Field | Type | Rule |
|---|---|---|
| `name` | string | required; max 50 characters; unique |
| `description` | text | optional; max 200 characters |

**Endpoints**

| Method | Path | Who | Notes |
|---|---|---|---|
| GET | `/api/tags` | Any user | List, paginated; `search` filters |
| GET | `/api/tags/:id` | Any user | One tag |
| POST | `/api/tags` | Any user | Create |
| PATCH | `/api/tags/:id` | Any user | Change some fields |
| DELETE | `/api/tags/:id` | Any user | Delete |

**Rules**

- Request bodies and query strings are checked by zod schemas in `tags.schema.ts`; update uses `.partial()` of the create schema.
- The list uses `paginate()` and `sendPage()`; `search` matches `name` (case-insensitive).
- `name` is unique: the service checks first and throws `AppError.conflict`; the unique index is the backstop.
- Reads are open to every signed-in user.

**Screen**

- `TagsPage` shows the list, a form built from `FIELDS` (`ResourceForm`), pagination and an empty state.
- Everyone can add and delete.
- Errors from the API show through `<ErrorMessage>`; the form keeps what the user typed when a save fails.

### 12.3 Teams

Teams that people and projects belong to.

| Item | Value |
|---|---|
| Folder | `server/src/modules/teams/` |
| Model | `Team` (`server/prisma/schema.prisma`) |
| Scope | global list |
| Write access | admins only (`requireRole(Role.ADMIN)`) |
| Client page | `client/src/pages/TeamsPage.tsx` |
| Help article | `docs/knowledge-base/teams.md` |

**Fields**

| Field | Type | Rule |
|---|---|---|
| `name` | string | required; max 100 characters; unique |
| `mission` | text | optional; max 500 characters |
| `size` | int | optional; 1 to 1000; added later (see section 15) |
| `active` | bool | optional; added later (see section 15) |

**Endpoints**

| Method | Path | Who | Notes |
|---|---|---|---|
| GET | `/api/teams` | Any user | List, paginated; `search` filters |
| GET | `/api/teams/:id` | Any user | One team |
| POST | `/api/teams` | Admin | Create |
| PATCH | `/api/teams/:id` | Admin | Change some fields |
| DELETE | `/api/teams/:id` | Admin | Delete |

**Rules**

- Request bodies and query strings are checked by zod schemas in `teams.schema.ts`; update uses `.partial()` of the create schema.
- The list uses `paginate()` and `sendPage()`; `search` matches `name` (case-insensitive).
- `name` is unique: the service checks first and throws `AppError.conflict`; the unique index is the backstop.
- Reads are open to every signed-in user.

**Screen**

- `TeamsPage` shows the list, a form built from `FIELDS` (`ResourceForm`), pagination and an empty state.
- The form and the Delete button show only for admins.
- Errors from the API show through `<ErrorMessage>`; the form keeps what the user typed when a save fails.

### 12.4 Skills

Skills people can be matched to.

| Item | Value |
|---|---|
| Folder | `server/src/modules/skills/` |
| Model | `Skill` (`server/prisma/schema.prisma`) |
| Scope | global list |
| Write access | admins only (`requireRole(Role.ADMIN)`) |
| Client page | `client/src/pages/SkillsPage.tsx` |
| Help article | `docs/knowledge-base/skills.md` |

**Fields**

| Field | Type | Rule |
|---|---|---|
| `name` | string | required; max 100 characters; unique |
| `area` | string | optional; max 100 characters |
| `level` | int | optional; 1 to 5; added later (see section 15) |

**Endpoints**

| Method | Path | Who | Notes |
|---|---|---|---|
| GET | `/api/skills` | Any user | List, paginated; `search` filters |
| GET | `/api/skills/:id` | Any user | One skill |
| POST | `/api/skills` | Admin | Create |
| PATCH | `/api/skills/:id` | Admin | Change some fields |
| DELETE | `/api/skills/:id` | Admin | Delete |

**Rules**

- Request bodies and query strings are checked by zod schemas in `skills.schema.ts`; update uses `.partial()` of the create schema.
- The list uses `paginate()` and `sendPage()`; `search` matches `name` (case-insensitive).
- `name` is unique: the service checks first and throws `AppError.conflict`; the unique index is the backstop.
- Reads are open to every signed-in user.

**Screen**

- `SkillsPage` shows the list, a form built from `FIELDS` (`ResourceForm`), pagination and an empty state.
- The form and the Delete button show only for admins.
- Errors from the API show through `<ErrorMessage>`; the form keeps what the user typed when a save fails.

### 12.5 Locations

Offices and sites.

| Item | Value |
|---|---|
| Folder | `server/src/modules/locations/` |
| Model | `Location` (`server/prisma/schema.prisma`) |
| Scope | global list |
| Write access | admins only (`requireRole(Role.ADMIN)`) |
| Client page | `client/src/pages/LocationsPage.tsx` |
| Help article | `docs/knowledge-base/locations.md` |

**Fields**

| Field | Type | Rule |
|---|---|---|
| `name` | string | required; max 100 characters; unique |
| `city` | string | optional; max 100 characters |
| `country` | string | optional; max 100 characters; added later (see section 15) |
| `capacity` | int | optional; 0 to 100000; added later (see section 15) |

**Endpoints**

| Method | Path | Who | Notes |
|---|---|---|---|
| GET | `/api/locations` | Any user | List, paginated; `search` filters |
| GET | `/api/locations/:id` | Any user | One location |
| POST | `/api/locations` | Admin | Create |
| PATCH | `/api/locations/:id` | Admin | Change some fields |
| DELETE | `/api/locations/:id` | Admin | Delete |

**Rules**

- Request bodies and query strings are checked by zod schemas in `locations.schema.ts`; update uses `.partial()` of the create schema.
- The list uses `paginate()` and `sendPage()`; `search` matches `name` (case-insensitive).
- `name` is unique: the service checks first and throws `AppError.conflict`; the unique index is the backstop.
- Reads are open to every signed-in user.

**Screen**

- `LocationsPage` shows the list, a form built from `FIELDS` (`ResourceForm`), pagination and an empty state.
- The form and the Delete button show only for admins.
- Errors from the API show through `<ErrorMessage>`; the form keeps what the user typed when a save fails.

### 12.6 Vendors

Outside companies we buy from.

| Item | Value |
|---|---|
| Folder | `server/src/modules/vendors/` |
| Model | `Vendor` (`server/prisma/schema.prisma`) |
| Scope | global list |
| Write access | admins only (`requireRole(Role.ADMIN)`) |
| Client page | `client/src/pages/VendorsPage.tsx` |
| Help article | `docs/knowledge-base/vendors.md` |

**Fields**

| Field | Type | Rule |
|---|---|---|
| `name` | string | required; max 150 characters; unique |
| `contactEmail` | string | optional; max 200 characters |
| `website` | string | optional; max 200 characters; added later (see section 15) |
| `status` | enum | optional; one of ACTIVE, PAUSED, ENDED, default ACTIVE; added later (see section 15) |

**Endpoints**

| Method | Path | Who | Notes |
|---|---|---|---|
| GET | `/api/vendors` | Any user | List, paginated; `search`, `status` filters |
| GET | `/api/vendors/:id` | Any user | One vendor |
| POST | `/api/vendors` | Admin | Create |
| PATCH | `/api/vendors/:id` | Admin | Change some fields |
| DELETE | `/api/vendors/:id` | Admin | Delete |

**Rules**

- Request bodies and query strings are checked by zod schemas in `vendors.schema.ts`; update uses `.partial()` of the create schema.
- The list uses `paginate()` and `sendPage()`; `search` matches `name` (case-insensitive).
- The list also filters by `status`.
- `name` is unique: the service checks first and throws `AppError.conflict`; the unique index is the backstop.
- Reads are open to every signed-in user.

**Screen**

- `VendorsPage` shows the list, a form built from `FIELDS` (`ResourceForm`), pagination and a filter and an empty state.
- The form and the Delete button show only for admins.
- Errors from the API show through `<ErrorMessage>`; the form keeps what the user typed when a save fails.

### 12.7 Products

Products the company sells.

| Item | Value |
|---|---|
| Folder | `server/src/modules/products/` |
| Model | `Product` (`server/prisma/schema.prisma`) |
| Scope | global list |
| Write access | admins only (`requireRole(Role.ADMIN)`) |
| Client page | `client/src/pages/ProductsPage.tsx` |
| Help article | `docs/knowledge-base/products.md` |

**Fields**

| Field | Type | Rule |
|---|---|---|
| `name` | string | required; max 150 characters; unique |
| `sku` | string | optional; max 50 characters |
| `priceCents` | int | optional; 0 to 100000000; added later (see section 15) |
| `lifecycle` | enum | optional; one of DRAFT, LIVE, RETIRED, default DRAFT; added later (see section 15) |

**Endpoints**

| Method | Path | Who | Notes |
|---|---|---|---|
| GET | `/api/products` | Any user | List, paginated; `search`, `lifecycle` filters |
| GET | `/api/products/:id` | Any user | One product |
| POST | `/api/products` | Admin | Create |
| PATCH | `/api/products/:id` | Admin | Change some fields |
| DELETE | `/api/products/:id` | Admin | Delete |

**Rules**

- Request bodies and query strings are checked by zod schemas in `products.schema.ts`; update uses `.partial()` of the create schema.
- The list uses `paginate()` and `sendPage()`; `search` matches `name` (case-insensitive).
- The list also filters by `lifecycle`.
- `name` is unique: the service checks first and throws `AppError.conflict`; the unique index is the backstop.
- Reads are open to every signed-in user.

**Screen**

- `ProductsPage` shows the list, a form built from `FIELDS` (`ResourceForm`), pagination and a filter and an empty state.
- The form and the Delete button show only for admins.
- Errors from the API show through `<ErrorMessage>`; the form keeps what the user typed when a save fails.

### 12.8 Announcements

Company news shown to everyone.

| Item | Value |
|---|---|
| Folder | `server/src/modules/announcements/` |
| Model | `Announcement` (`server/prisma/schema.prisma`) |
| Scope | global list |
| Write access | admins only (`requireRole(Role.ADMIN)`) |
| Client page | `client/src/pages/AnnouncementsPage.tsx` |
| Help article | `docs/knowledge-base/announcements.md` |

**Fields**

| Field | Type | Rule |
|---|---|---|
| `title` | string | required; max 200 characters |
| `body` | text | required; max 2000 characters |
| `status` | enum | optional; one of DRAFT, PUBLISHED, default DRAFT |
| `publishAt` | datetime | optional; added later (see section 15) |

**Endpoints**

| Method | Path | Who | Notes |
|---|---|---|---|
| GET | `/api/announcements` | Any user | List, paginated; `search`, `status` filters |
| GET | `/api/announcements/:id` | Any user | One announcement |
| POST | `/api/announcements` | Admin | Create |
| PATCH | `/api/announcements/:id` | Admin | Change some fields |
| DELETE | `/api/announcements/:id` | Admin | Delete |

**Rules**

- Request bodies and query strings are checked by zod schemas in `announcements.schema.ts`; update uses `.partial()` of the create schema.
- The list uses `paginate()` and `sendPage()`; `search` matches `title` (case-insensitive).
- The list also filters by `status`.
- Reads are open to every signed-in user.

**Screen**

- `AnnouncementsPage` shows the list, a form built from `FIELDS` (`ResourceForm`), pagination and a filter and an empty state.
- The form and the Delete button show only for admins.
- Errors from the API show through `<ErrorMessage>`; the form keeps what the user typed when a save fails.

### 12.9 Faqs

Questions and answers for new joiners.

| Item | Value |
|---|---|
| Folder | `server/src/modules/faqs/` |
| Model | `Faq` (`server/prisma/schema.prisma`) |
| Scope | global list |
| Write access | admins only (`requireRole(Role.ADMIN)`) |
| Client page | `client/src/pages/FaqsPage.tsx` |
| Help article | `docs/knowledge-base/faqs.md` |

**Fields**

| Field | Type | Rule |
|---|---|---|
| `question` | string | required; max 300 characters |
| `answer` | text | required; max 2000 characters |
| `position` | int | optional; 0 to 10000; added later (see section 15) |
| `published` | bool | optional; added later (see section 15) |

**Endpoints**

| Method | Path | Who | Notes |
|---|---|---|---|
| GET | `/api/faqs` | Any user | List, paginated; `search` filters |
| GET | `/api/faqs/:id` | Any user | One FAQ |
| POST | `/api/faqs` | Admin | Create |
| PATCH | `/api/faqs/:id` | Admin | Change some fields |
| DELETE | `/api/faqs/:id` | Admin | Delete |

**Rules**

- Request bodies and query strings are checked by zod schemas in `faqs.schema.ts`; update uses `.partial()` of the create schema.
- The list uses `paginate()` and `sendPage()`; `search` matches `question` (case-insensitive).
- Reads are open to every signed-in user.

**Screen**

- `FaqsPage` shows the list, a form built from `FIELDS` (`ResourceForm`), pagination and an empty state.
- The form and the Delete button show only for admins.
- Errors from the API show through `<ErrorMessage>`; the form keeps what the user typed when a save fails.

### 12.10 Milestones

Dated goals inside a project.

| Item | Value |
|---|---|
| Folder | `server/src/modules/milestones/` |
| Model | `Milestone` (`server/prisma/schema.prisma`) |
| Scope | belongs to one project (`projectId`, `createdById`) |
| Write access | create: any signed-in user; change/delete: creator or admin |
| Client page | `client/src/pages/MilestonesPage.tsx` |
| Help article | `docs/knowledge-base/milestones.md` |

**Fields**

| Field | Type | Rule |
|---|---|---|
| `title` | string | required; max 200 characters |
| `status` | enum | optional; one of PLANNED, ACTIVE, DONE, default PLANNED |
| `dueDate` | date | optional; added later (see section 15) |
| `description` | text | optional; max 1000 characters; added later (see section 15) |

**Endpoints**

| Method | Path | Who | Notes |
|---|---|---|---|
| GET | `/api/projects/:projectId/milestones` | Any user | List for one project, paginated |
| POST | `/api/projects/:projectId/milestones` | Any user | Create; `createdById` is the caller |
| GET | `/api/milestones/:id` | Any user | One milestone |
| PATCH | `/api/milestones/:id` | Creator or admin | Change some fields |
| DELETE | `/api/milestones/:id` | Creator or admin | Delete |

**Rules**

- Request bodies and query strings are checked by zod schemas in `milestones.schema.ts`; update uses `.partial()` of the create schema.
- The list uses `paginate()` and `sendPage()`; `search` matches `title` (case-insensitive).
- The list also filters by `status`.
- The service calls `getProject(projectId)` first, so an unknown project gives 404.
- `createdById` always comes from `req.user`, never from the request body.
- Deleting a project deletes its milestones (`onDelete: Cascade`).

**Screen**

- `MilestonesPage` shows the list, a form built from `FIELDS` (`ResourceForm`), pagination and a filter and an empty state.
- Delete shows for the creator and for admins.
- Errors from the API show through `<ErrorMessage>`; the form keeps what the user typed when a save fails.

### 12.11 Risks

Things that could go wrong in a project.

| Item | Value |
|---|---|
| Folder | `server/src/modules/risks/` |
| Model | `Risk` (`server/prisma/schema.prisma`) |
| Scope | belongs to one project (`projectId`, `createdById`) |
| Write access | create: any signed-in user; change/delete: creator or admin |
| Client page | `client/src/pages/RisksPage.tsx` |
| Help article | `docs/knowledge-base/risks.md` |

**Fields**

| Field | Type | Rule |
|---|---|---|
| `title` | string | required; max 200 characters |
| `severity` | enum | optional; one of LOW, MEDIUM, HIGH, default MEDIUM |
| `state` | enum | optional; one of OPEN, MITIGATED, CLOSED, default OPEN; added later (see section 15) |
| `mitigation` | text | optional; max 1000 characters; added later (see section 15) |

**Endpoints**

| Method | Path | Who | Notes |
|---|---|---|---|
| GET | `/api/projects/:projectId/risks` | Any user | List for one project, paginated |
| POST | `/api/projects/:projectId/risks` | Any user | Create; `createdById` is the caller |
| GET | `/api/risks/:id` | Any user | One risk |
| PATCH | `/api/risks/:id` | Creator or admin | Change some fields |
| DELETE | `/api/risks/:id` | Creator or admin | Delete |

**Rules**

- Request bodies and query strings are checked by zod schemas in `risks.schema.ts`; update uses `.partial()` of the create schema.
- The list uses `paginate()` and `sendPage()`; `search` matches `title` (case-insensitive).
- The list also filters by `severity`.
- The service calls `getProject(projectId)` first, so an unknown project gives 404.
- `createdById` always comes from `req.user`, never from the request body.
- Deleting a project deletes its risks (`onDelete: Cascade`).

**Screen**

- `RisksPage` shows the list, a form built from `FIELDS` (`ResourceForm`), pagination and a filter and an empty state.
- Delete shows for the creator and for admins.
- Errors from the API show through `<ErrorMessage>`; the form keeps what the user typed when a save fails.

### 12.12 ProjectDocuments

Links to project documents.

| Item | Value |
|---|---|
| Folder | `server/src/modules/documents/` |
| Model | `ProjectDocument` (`server/prisma/schema.prisma`) |
| Scope | belongs to one project (`projectId`, `createdById`) |
| Write access | create: any signed-in user; change/delete: creator or admin |
| Client page | `client/src/pages/ProjectDocumentsPage.tsx` |
| Help article | `docs/knowledge-base/documents.md` |

**Fields**

| Field | Type | Rule |
|---|---|---|
| `title` | string | required; max 200 characters |
| `url` | string | required; max 500 characters |
| `kind` | string | optional; max 50 characters; added later (see section 15) |

**Endpoints**

| Method | Path | Who | Notes |
|---|---|---|---|
| GET | `/api/projects/:projectId/documents` | Any user | List for one project, paginated |
| POST | `/api/projects/:projectId/documents` | Any user | Create; `createdById` is the caller |
| GET | `/api/documents/:id` | Any user | One document |
| PATCH | `/api/documents/:id` | Creator or admin | Change some fields |
| DELETE | `/api/documents/:id` | Creator or admin | Delete |

**Rules**

- Request bodies and query strings are checked by zod schemas in `documents.schema.ts`; update uses `.partial()` of the create schema.
- The list uses `paginate()` and `sendPage()`; `search` matches `title` (case-insensitive).
- The service calls `getProject(projectId)` first, so an unknown project gives 404.
- `createdById` always comes from `req.user`, never from the request body.
- Deleting a project deletes its documents (`onDelete: Cascade`).

**Screen**

- `ProjectDocumentsPage` shows the list, a form built from `FIELDS` (`ResourceForm`), pagination and an empty state.
- Delete shows for the creator and for admins.
- Errors from the API show through `<ErrorMessage>`; the form keeps what the user typed when a save fails.

### 12.13 TimeEntries

Hours people spent on a project.

| Item | Value |
|---|---|
| Folder | `server/src/modules/time-entries/` |
| Model | `TimeEntry` (`server/prisma/schema.prisma`) |
| Scope | belongs to one project (`projectId`, `createdById`) |
| Write access | create: any signed-in user; change/delete: creator or admin |
| Client page | `client/src/pages/TimeEntriesPage.tsx` |
| Help article | `docs/knowledge-base/time-entries.md` |

**Fields**

| Field | Type | Rule |
|---|---|---|
| `note` | string | required; max 300 characters |
| `minutes` | int | required; 1 to 1440 |
| `workedOn` | date | required |
| `billable` | bool | optional; added later (see section 15) |

**Endpoints**

| Method | Path | Who | Notes |
|---|---|---|---|
| GET | `/api/projects/:projectId/time-entries` | Any user | List for one project, paginated |
| POST | `/api/projects/:projectId/time-entries` | Any user | Create; `createdById` is the caller |
| GET | `/api/time-entries/:id` | Any user | One time entry |
| PATCH | `/api/time-entries/:id` | Creator or admin | Change some fields |
| DELETE | `/api/time-entries/:id` | Creator or admin | Delete |

**Rules**

- Request bodies and query strings are checked by zod schemas in `time-entries.schema.ts`; update uses `.partial()` of the create schema.
- The list uses `paginate()` and `sendPage()`; `search` matches `note` (case-insensitive).
- The service calls `getProject(projectId)` first, so an unknown project gives 404.
- `createdById` always comes from `req.user`, never from the request body.
- Deleting a project deletes its time entries (`onDelete: Cascade`).

**Screen**

- `TimeEntriesPage` shows the list, a form built from `FIELDS` (`ResourceForm`), pagination and an empty state.
- Delete shows for the creator and for admins.
- Errors from the API show through `<ErrorMessage>`; the form keeps what the user typed when a save fails.

### 12.14 Sprints

Short work cycles.

| Item | Value |
|---|---|
| Folder | `server/src/modules/sprints/` |
| Model | `Sprint` (`server/prisma/schema.prisma`) |
| Scope | belongs to one project (`projectId`, `createdById`) |
| Write access | create: any signed-in user; change/delete: creator or admin |
| Client page | `client/src/pages/SprintsPage.tsx` |
| Help article | `docs/knowledge-base/sprints.md` |

**Fields**

| Field | Type | Rule |
|---|---|---|
| `name` | string | required; max 100 characters |
| `goal` | text | optional; max 500 characters |
| `status` | enum | optional; one of PLANNED, ACTIVE, CLOSED, default PLANNED; added later (see section 15) |
| `startsOn` | date | optional; added later (see section 15) |
| `endsOn` | date | optional; added later (see section 15) |

**Endpoints**

| Method | Path | Who | Notes |
|---|---|---|---|
| GET | `/api/projects/:projectId/sprints` | Any user | List for one project, paginated |
| POST | `/api/projects/:projectId/sprints` | Any user | Create; `createdById` is the caller |
| GET | `/api/sprints/:id` | Any user | One sprint |
| PATCH | `/api/sprints/:id` | Creator or admin | Change some fields |
| DELETE | `/api/sprints/:id` | Creator or admin | Delete |

**Rules**

- Request bodies and query strings are checked by zod schemas in `sprints.schema.ts`; update uses `.partial()` of the create schema.
- The list uses `paginate()` and `sendPage()`; `search` matches `name` (case-insensitive).
- The list also filters by `status`.
- The service calls `getProject(projectId)` first, so an unknown project gives 404.
- `createdById` always comes from `req.user`, never from the request body.
- Deleting a project deletes its sprints (`onDelete: Cascade`).

**Screen**

- `SprintsPage` shows the list, a form built from `FIELDS` (`ResourceForm`), pagination and a filter and an empty state.
- Delete shows for the creator and for admins.
- Errors from the API show through `<ErrorMessage>`; the form keeps what the user typed when a save fails.

### 12.15 Meetings

Project meetings, their duration, and the invitations with their RSVP answers.

| Item | Value |
|---|---|
| Folder | `server/src/modules/meetings/` |
| Model | `Meeting`, `MeetingInvitation` (`server/prisma/schema.prisma`) |
| Scope | belongs to one project (`projectId`, `createdById`); invitations belong to a meeting and a user |
| Write access | create: any signed-in user; change/delete/invite/remove: creator or admin; RSVP: the invited user |
| Client page | `client/src/pages/MeetingsPage.tsx`, `client/src/pages/MyMeetingsPage.tsx` |
| Help article | `docs/knowledge-base/meetings.md` |

**Fields**

| Field | Type | Rule |
|---|---|---|
| `title` | string | required; max 200 characters |
| `scheduledAt` | datetime | required |
| `durationMinutes` | int | optional; 15 to 480, default 60 |
| `notes` | text | optional; max 2000 characters; added later (see section 15) |
| `place` | string | optional; max 200 characters; added later (see section 15) |

**Invitation fields**

| Field | Type | Rule |
|---|---|---|
| `answer` | enum | optional; one of YES, NO, MAYBE (`RsvpAnswer`); null means no answer yet |
| `answeredAt` | datetime | optional; set whenever the answer changes |

**Endpoints**

| Method | Path | Who | Notes |
|---|---|---|---|
| GET | `/api/projects/:projectId/meetings` | Any user | List for one project, paginated |
| POST | `/api/projects/:projectId/meetings` | Any user | Create; `createdById` is the caller |
| GET | `/api/meetings/mine` | Any user | List my invitations across all projects, newest meeting first, paginated |
| GET | `/api/meetings/:id` | Any user | One meeting with its invitations, users and answer counts |
| PATCH | `/api/meetings/:id` | Creator or admin | Change some fields; notifies invitees when the time or place changes |
| DELETE | `/api/meetings/:id` | Creator or admin | Delete; invitations go with `onDelete: Cascade` |
| POST | `/api/meetings/:id/invitations` | Creator or admin | Invite a user (`userId`); notifies the invitee |
| DELETE | `/api/meetings/:id/invitations/:userId` | Creator or admin | Remove an invited user |
| PUT | `/api/meetings/:id/rsvp` | Invited user | Answer YES, NO or MAYBE (`answer`) |

**Rules**

- Request bodies and query strings are checked by zod schemas in `meetings.schema.ts`; update uses `.partial()` of the create schema.
- The list uses `paginate()` and `sendPage()`; `search` matches `title` (case-insensitive).
- The service calls `getProject(projectId)` first, so an unknown project gives 404.
- `createdById` always comes from `req.user`, never from the request body.
- Deleting a project deletes its meetings (`onDelete: Cascade`).
- A meeting is past once it ended (`scheduledAt` + `durationMinutes`); a past meeting cannot be changed, deleted, or have its invitations or answers changed (`AppError.badRequest`).
- A user can answer only until the meeting starts; answering later gives `AppError.badRequest`.
- A user cannot be invited to two overlapping meetings (`AppError.conflict`). Overlap is half-open: touching meetings do not overlap. The check uses `$queryRaw` because Prisma cannot express the end-time arithmetic.
- The same user cannot be invited twice: the service checks first and throws `AppError.conflict`; the `(meetingId, userId)` unique index is the backstop.
- A meeting has at most 100 invited users (`MEETING_MAX_INVITEES`); the detail response returns all invitations without paging.
- Inviting and a meeting time/place change call `createNotification()`; the actor is never notified.

**Screen**

- `MeetingsPage` shows the list, a form built from `FIELDS` (`ResourceForm`), pagination and an empty state.
- **Details** loads one meeting and shows the invitees, their answers and the Yes/No/Maybe/no-answer counts, plus the invite, remove and RSVP controls; invite and remove show for the creator and for admins, RSVP for the invited user.
- `MyMeetingsPage` lists my invitations across projects (newest first) with pagination, and the Yes/No/Maybe buttons.
- Delete shows for the creator and for admins.
- Invite, remove and RSVP controls are hidden for past meetings, and the buttons are disabled while a request is in flight.
- Errors from the API show through `<ErrorMessage>`; the form keeps what the user typed when a save fails.

### 12.16 ChecklistItems

Small to-do lines that belong to a project.

| Item | Value |
|---|---|
| Folder | `server/src/modules/checklist-items/` |
| Model | `ChecklistItem` (`server/prisma/schema.prisma`) |
| Scope | belongs to one project (`projectId`, `createdById`) |
| Write access | create: any signed-in user; change/delete: creator or admin |
| Client page | `client/src/pages/ChecklistItemsPage.tsx` |
| Help article | `docs/knowledge-base/checklist-items.md` |

**Fields**

| Field | Type | Rule |
|---|---|---|
| `text` | string | required; max 300 characters |
| `done` | bool | optional; added later (see section 15) |
| `position` | int | optional; 0 to 10000; added later (see section 15) |

**Endpoints**

| Method | Path | Who | Notes |
|---|---|---|---|
| GET | `/api/projects/:projectId/checklist-items` | Any user | List for one project, paginated |
| POST | `/api/projects/:projectId/checklist-items` | Any user | Create; `createdById` is the caller |
| GET | `/api/checklist-items/:id` | Any user | One checklist item |
| PATCH | `/api/checklist-items/:id` | Creator or admin | Change some fields |
| DELETE | `/api/checklist-items/:id` | Creator or admin | Delete |

**Rules**

- Request bodies and query strings are checked by zod schemas in `checklist-items.schema.ts`; update uses `.partial()` of the create schema.
- The list uses `paginate()` and `sendPage()`; `search` matches `text` (case-insensitive).
- The service calls `getProject(projectId)` first, so an unknown project gives 404.
- `createdById` always comes from `req.user`, never from the request body.
- Deleting a project deletes its checklist items (`onDelete: Cascade`).

**Screen**

- `ChecklistItemsPage` shows the list, a form built from `FIELDS` (`ResourceForm`), pagination and an empty state.
- Delete shows for the creator and for admins.
- Errors from the API show through `<ErrorMessage>`; the form keeps what the user typed when a save fails.

### 12.17 Expenses

Money spent on a project.

| Item | Value |
|---|---|
| Folder | `server/src/modules/expenses/` |
| Model | `Expense` (`server/prisma/schema.prisma`) |
| Scope | belongs to one project (`projectId`, `createdById`) |
| Write access | create: any signed-in user; change/delete: creator or admin |
| Client page | `client/src/pages/ExpensesPage.tsx` |
| Help article | `docs/knowledge-base/expenses.md` |

**Fields**

| Field | Type | Rule |
|---|---|---|
| `description` | string | required; max 300 characters |
| `amountCents` | int | required; 1 to 1000000000 |
| `currency` | string | optional; max 3 characters; added later (see section 15) |
| `status` | enum | optional; one of PENDING, APPROVED, REJECTED, default PENDING; added later (see section 15) |

**Endpoints**

| Method | Path | Who | Notes |
|---|---|---|---|
| GET | `/api/projects/:projectId/expenses` | Any user | List for one project, paginated |
| POST | `/api/projects/:projectId/expenses` | Any user | Create; `createdById` is the caller |
| GET | `/api/expenses/:id` | Any user | One expense |
| PATCH | `/api/expenses/:id` | Creator or admin | Change some fields |
| DELETE | `/api/expenses/:id` | Creator or admin | Delete |

**Rules**

- Request bodies and query strings are checked by zod schemas in `expenses.schema.ts`; update uses `.partial()` of the create schema.
- The list uses `paginate()` and `sendPage()`; `search` matches `description` (case-insensitive).
- The list also filters by `status`.
- The service calls `getProject(projectId)` first, so an unknown project gives 404.
- `createdById` always comes from `req.user`, never from the request body.
- Deleting a project deletes its expenses (`onDelete: Cascade`).

**Screen**

- `ExpensesPage` shows the list, a form built from `FIELDS` (`ResourceForm`), pagination and a filter and an empty state.
- Delete shows for the creator and for admins.
- Errors from the API show through `<ErrorMessage>`; the form keeps what the user typed when a save fails.

### 12.18 Decisions

A record of what was decided and why.

| Item | Value |
|---|---|
| Folder | `server/src/modules/decisions/` |
| Model | `Decision` (`server/prisma/schema.prisma`) |
| Scope | belongs to one project (`projectId`, `createdById`) |
| Write access | create: any signed-in user; change/delete: creator or admin |
| Client page | `client/src/pages/DecisionsPage.tsx` |
| Help article | `docs/knowledge-base/decisions.md` |

**Fields**

| Field | Type | Rule |
|---|---|---|
| `title` | string | required; max 200 characters |
| `outcome` | text | optional; max 1000 characters |
| `status` | enum | optional; one of PROPOSED, ACCEPTED, SUPERSEDED, default PROPOSED; added later (see section 15) |
| `decidedOn` | date | optional; added later (see section 15) |

**Endpoints**

| Method | Path | Who | Notes |
|---|---|---|---|
| GET | `/api/projects/:projectId/decisions` | Any user | List for one project, paginated |
| POST | `/api/projects/:projectId/decisions` | Any user | Create; `createdById` is the caller |
| GET | `/api/decisions/:id` | Any user | One decision |
| PATCH | `/api/decisions/:id` | Creator or admin | Change some fields |
| DELETE | `/api/decisions/:id` | Creator or admin | Delete |

**Rules**

- Request bodies and query strings are checked by zod schemas in `decisions.schema.ts`; update uses `.partial()` of the create schema.
- The list uses `paginate()` and `sendPage()`; `search` matches `title` (case-insensitive).
- The list also filters by `status`.
- The service calls `getProject(projectId)` first, so an unknown project gives 404.
- `createdById` always comes from `req.user`, never from the request body.
- Deleting a project deletes its decisions (`onDelete: Cascade`).

**Screen**

- `DecisionsPage` shows the list, a form built from `FIELDS` (`ResourceForm`), pagination and a filter and an empty state.
- Delete shows for the creator and for admins.
- Errors from the API show through `<ErrorMessage>`; the form keeps what the user typed when a save fails.

### 12.19 Releases

Versions shipped from a project.

| Item | Value |
|---|---|
| Folder | `server/src/modules/releases/` |
| Model | `Release` (`server/prisma/schema.prisma`) |
| Scope | belongs to one project (`projectId`, `createdById`) |
| Write access | create: any signed-in user; change/delete: creator or admin |
| Client page | `client/src/pages/ReleasesPage.tsx` |
| Help article | `docs/knowledge-base/releases.md` |

**Fields**

| Field | Type | Rule |
|---|---|---|
| `version` | string | required; max 50 characters |
| `notes` | text | optional; max 2000 characters |
| `status` | enum | optional; one of PLANNED, SHIPPED, ROLLED_BACK, default PLANNED; added later (see section 15) |
| `releasedOn` | date | optional; added later (see section 15) |

**Endpoints**

| Method | Path | Who | Notes |
|---|---|---|---|
| GET | `/api/projects/:projectId/releases` | Any user | List for one project, paginated |
| POST | `/api/projects/:projectId/releases` | Any user | Create; `createdById` is the caller |
| GET | `/api/releases/:id` | Any user | One release |
| PATCH | `/api/releases/:id` | Creator or admin | Change some fields |
| DELETE | `/api/releases/:id` | Creator or admin | Delete |

**Rules**

- Request bodies and query strings are checked by zod schemas in `releases.schema.ts`; update uses `.partial()` of the create schema.
- The list uses `paginate()` and `sendPage()`; `search` matches `version` (case-insensitive).
- The list also filters by `status`.
- The service calls `getProject(projectId)` first, so an unknown project gives 404.
- `createdById` always comes from `req.user`, never from the request body.
- Deleting a project deletes its releases (`onDelete: Cascade`).

**Screen**

- `ReleasesPage` shows the list, a form built from `FIELDS` (`ResourceForm`), pagination and a filter and an empty state.
- Delete shows for the creator and for admins.
- Errors from the API show through `<ErrorMessage>`; the form keeps what the user typed when a save fails.

## 13. Endpoint index

| Method | Path | Who |
|---|---|---|
| GET | `/api/health` | Public |
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Signed in |
| GET | `/api/users` | Admin |
| GET | `/api/users/directory` | Signed in |
| PATCH | `/api/users/:userId/organization` | Admin |
| GET | `/api/projects` | Signed in |
| GET | `/api/projects/:id` | Signed in |
| POST | `/api/projects` | Admin |
| GET | `/api/projects/:projectId/tasks` | Signed in |
| POST | `/api/projects/:projectId/tasks` | Signed in |
| PATCH | `/api/tasks/:taskId/status` | Signed in |
| PATCH | `/api/tasks/:taskId/assignee` | Admin |
| GET | `/api/tasks/:taskId/comments` | Signed in |
| POST | `/api/tasks/:taskId/comments` | Signed in |
| GET | `/api/departments` | Signed in |
| POST | `/api/departments` | Admin |
| PATCH | `/api/departments/:departmentId` | Admin |
| DELETE | `/api/departments/:departmentId` | Admin |
| GET | `/api/designations` | Signed in |
| POST | `/api/designations` | Admin |
| PATCH | `/api/designations/:designationId` | Admin |
| DELETE | `/api/designations/:designationId` | Admin |
| GET | `/api/holidays` | Signed in |
| POST | `/api/holidays` | Admin |
| DELETE | `/api/holidays/:holidayId` | Admin |
| GET | `/api/notifications` | Signed in (own) |
| GET | `/api/notifications/unread-count` | Signed in (own) |
| POST | `/api/notifications/read-all` | Signed in (own) |
| PATCH | `/api/notifications/:notificationId/read` | Signed in (own) |
| GET | `/api/dashboard/summary` | Signed in |
| GET | `/api/categories` | Any user |
| GET | `/api/categories/:id` | Any user |
| POST | `/api/categories` | Admin |
| PATCH | `/api/categories/:id` | Admin |
| DELETE | `/api/categories/:id` | Admin |
| GET | `/api/tags` | Any user |
| GET | `/api/tags/:id` | Any user |
| POST | `/api/tags` | Any user |
| PATCH | `/api/tags/:id` | Any user |
| DELETE | `/api/tags/:id` | Any user |
| GET | `/api/teams` | Any user |
| GET | `/api/teams/:id` | Any user |
| POST | `/api/teams` | Admin |
| PATCH | `/api/teams/:id` | Admin |
| DELETE | `/api/teams/:id` | Admin |
| GET | `/api/skills` | Any user |
| GET | `/api/skills/:id` | Any user |
| POST | `/api/skills` | Admin |
| PATCH | `/api/skills/:id` | Admin |
| DELETE | `/api/skills/:id` | Admin |
| GET | `/api/locations` | Any user |
| GET | `/api/locations/:id` | Any user |
| POST | `/api/locations` | Admin |
| PATCH | `/api/locations/:id` | Admin |
| DELETE | `/api/locations/:id` | Admin |
| GET | `/api/vendors` | Any user |
| GET | `/api/vendors/:id` | Any user |
| POST | `/api/vendors` | Admin |
| PATCH | `/api/vendors/:id` | Admin |
| DELETE | `/api/vendors/:id` | Admin |
| GET | `/api/products` | Any user |
| GET | `/api/products/:id` | Any user |
| POST | `/api/products` | Admin |
| PATCH | `/api/products/:id` | Admin |
| DELETE | `/api/products/:id` | Admin |
| GET | `/api/announcements` | Any user |
| GET | `/api/announcements/:id` | Any user |
| POST | `/api/announcements` | Admin |
| PATCH | `/api/announcements/:id` | Admin |
| DELETE | `/api/announcements/:id` | Admin |
| GET | `/api/faqs` | Any user |
| GET | `/api/faqs/:id` | Any user |
| POST | `/api/faqs` | Admin |
| PATCH | `/api/faqs/:id` | Admin |
| DELETE | `/api/faqs/:id` | Admin |
| GET | `/api/projects/:projectId/milestones` | Any user |
| POST | `/api/projects/:projectId/milestones` | Any user |
| GET | `/api/milestones/:id` | Any user |
| PATCH | `/api/milestones/:id` | Creator or admin |
| DELETE | `/api/milestones/:id` | Creator or admin |
| GET | `/api/projects/:projectId/risks` | Any user |
| POST | `/api/projects/:projectId/risks` | Any user |
| GET | `/api/risks/:id` | Any user |
| PATCH | `/api/risks/:id` | Creator or admin |
| DELETE | `/api/risks/:id` | Creator or admin |
| GET | `/api/projects/:projectId/documents` | Any user |
| POST | `/api/projects/:projectId/documents` | Any user |
| GET | `/api/documents/:id` | Any user |
| PATCH | `/api/documents/:id` | Creator or admin |
| DELETE | `/api/documents/:id` | Creator or admin |
| GET | `/api/projects/:projectId/time-entries` | Any user |
| POST | `/api/projects/:projectId/time-entries` | Any user |
| GET | `/api/time-entries/:id` | Any user |
| PATCH | `/api/time-entries/:id` | Creator or admin |
| DELETE | `/api/time-entries/:id` | Creator or admin |
| GET | `/api/projects/:projectId/sprints` | Any user |
| POST | `/api/projects/:projectId/sprints` | Any user |
| GET | `/api/sprints/:id` | Any user |
| PATCH | `/api/sprints/:id` | Creator or admin |
| DELETE | `/api/sprints/:id` | Creator or admin |
| GET | `/api/projects/:projectId/meetings` | Any user |
| POST | `/api/projects/:projectId/meetings` | Any user |
| GET | `/api/meetings/mine` | Any user |
| GET | `/api/meetings/:id` | Any user |
| PATCH | `/api/meetings/:id` | Creator or admin |
| DELETE | `/api/meetings/:id` | Creator or admin |
| POST | `/api/meetings/:id/invitations` | Creator or admin |
| DELETE | `/api/meetings/:id/invitations/:userId` | Creator or admin |
| PUT | `/api/meetings/:id/rsvp` | Invited user |
| GET | `/api/projects/:projectId/checklist-items` | Any user |
| POST | `/api/projects/:projectId/checklist-items` | Any user |
| GET | `/api/checklist-items/:id` | Any user |
| PATCH | `/api/checklist-items/:id` | Creator or admin |
| DELETE | `/api/checklist-items/:id` | Creator or admin |
| GET | `/api/projects/:projectId/expenses` | Any user |
| POST | `/api/projects/:projectId/expenses` | Any user |
| GET | `/api/expenses/:id` | Any user |
| PATCH | `/api/expenses/:id` | Creator or admin |
| DELETE | `/api/expenses/:id` | Creator or admin |
| GET | `/api/projects/:projectId/decisions` | Any user |
| POST | `/api/projects/:projectId/decisions` | Any user |
| GET | `/api/decisions/:id` | Any user |
| PATCH | `/api/decisions/:id` | Creator or admin |
| DELETE | `/api/decisions/:id` | Creator or admin |
| GET | `/api/projects/:projectId/releases` | Any user |
| POST | `/api/projects/:projectId/releases` | Any user |
| GET | `/api/releases/:id` | Any user |
| PATCH | `/api/releases/:id` | Creator or admin |
| DELETE | `/api/releases/:id` | Creator or admin |

## 14. Permission matrix

| Feature | Read | Create | Change | Delete |
|---|---|---|---|---|
| Projects | Any user | Admin | — | — |
| Tasks | Any user | Any user | Status: any user; assignee: admin | — |
| Comments | Any user | Any user | — | — |
| Departments, designations, holidays | Any user | Admin | Admin | Admin |
| Notifications | Owner | System | Owner (mark read) | — |
| Categories | Any user | Admin | Admin | Admin |
| Tags | Any user | Any user | Any user | Any user |
| Teams | Any user | Admin | Admin | Admin |
| Skills | Any user | Admin | Admin | Admin |
| Locations | Any user | Admin | Admin | Admin |
| Vendors | Any user | Admin | Admin | Admin |
| Products | Any user | Admin | Admin | Admin |
| Announcements | Any user | Admin | Admin | Admin |
| Faqs | Any user | Admin | Admin | Admin |
| Milestones (per project) | Any user | Any user | Creator or admin | Creator or admin |
| Risks (per project) | Any user | Any user | Creator or admin | Creator or admin |
| ProjectDocuments (per project) | Any user | Any user | Creator or admin | Creator or admin |
| TimeEntries (per project) | Any user | Any user | Creator or admin | Creator or admin |
| Sprints (per project) | Any user | Any user | Creator or admin | Creator or admin |
| Meetings (per project) | Any user | Any user | Creator or admin | Creator or admin |
| Meeting invitations (per meeting) | Any user | Creator or admin | Creator or admin | Creator or admin |
| Meeting RSVP | Invited user | — | Invited user (until the meeting starts) | — |
| ChecklistItems (per project) | Any user | Any user | Creator or admin | Creator or admin |
| Expenses (per project) | Any user | Any user | Creator or admin | Creator or admin |
| Decisions (per project) | Any user | Any user | Creator or admin | Creator or admin |
| Releases (per project) | Any user | Any user | Creator or admin | Creator or admin |

## 15. Migration history

Every row is one folder in `server/prisma/migrations/`. Never edit an old one; add a new folder.

| Folder | What |
|---|---|
| `20260701093000_init` | Projects and tasks |
| `20260703093700_task_due_date` | Task due date |
| `20260705094400_add_users_and_roles` | Users and the Role enum |
| `20260707095100_add_task_assignee_and_comments` | Task assignee and comments |
| `20260709095800_add_departments_and_designations` | Departments, designations, user links |
| `20260711093000_add_holidays` | Holidays |
| `20260713093700_add_notifications` | Notifications |
| `20260715094400_add_categories` | Create the category table |
| `20260717095100_add_tags` | Create the tag table |
| `20260719095800_add_teams` | Create the team table |
| `20260721093000_add_skills` | Create the skill table |
| `20260723093700_add_locations` | Create the location table |
| `20260725094400_add_vendors` | Create the vendor table |
| `20260727095100_add_products` | Create the product table |
| `20260729095800_add_announcements` | Create the announcement table |
| `20260731093000_add_color_to_categories` | Add color to categories |
| `20260802093700_add_faqs` | Create the FAQ table |
| `20260804094400_add_milestones` | Create the milestone table |
| `20260806095100_add_size_to_teams` | Add size to teams |
| `20260808095800_add_risks` | Create the risk table |
| `20260810093000_add_level_to_skills` | Add level to skills |
| `20260812093700_add_documents` | Create the document table |
| `20260814094400_add_country_to_locations` | Add country to locations |
| `20260816095100_add_time_entries` | Create the time entry table |
| `20260818095800_add_website_to_vendors` | Add website to vendors |
| `20260820093000_add_sprints` | Create the sprint table |
| `20260822093700_add_price_cents_to_products` | Add priceCents to products |
| `20260824094400_add_meetings` | Create the meeting table |
| `20260826095100_add_publish_at_to_announcements` | Add publishAt to announcements |
| `20260828095800_add_checklist_items` | Create the checklist item table |
| `20260830093000_add_position_to_faqs` | Add position to FAQs |
| `20260901093700_add_expenses` | Create the expense table |
| `20260903094400_add_active_to_teams` | Add active to teams |
| `20260905095100_add_due_date_to_milestones` | Add dueDate to milestones |
| `20260907095800_add_decisions` | Create the decision table |
| `20260909093000_add_state_to_risks` | Add state to risks |
| `20260911093700_add_releases` | Create the release table |
| `20260913094400_add_capacity_to_locations` | Add capacity to locations |
| `20260915095100_add_kind_to_documents` | Add kind to documents |
| `20260917095800_add_status_to_vendors` | Add status to vendors |
| `20260919093000_add_billable_to_time_entries` | Add billable to time entries |
| `20260921093700_add_lifecycle_to_products` | Add lifecycle to products |
| `20260923094400_add_status_to_sprints` | Add status to sprints |
| `20260925095100_add_notes_to_meetings` | Add notes to meetings |
| `20260927095800_add_published_to_faqs` | Add published to FAQs |
| `20260929093000_add_done_to_checklist_items` | Add done to checklist items |
| `20261001093700_add_description_to_milestones` | Add description to milestones |
| `20261003094400_add_currency_to_expenses` | Add currency to expenses |
| `20261005095100_add_mitigation_to_risks` | Add mitigation to risks |
| `20261007095800_add_status_to_decisions` | Add status to decisions |
| `20261009093000_add_status_to_releases` | Add status to releases |
| `20261011093700_add_starts_on_and_ends_on_to_sprints` | Add startsOn, endsOn to sprints |
| `20261013094400_add_place_to_meetings` | Add place to meetings |
| `20261015095100_add_position_to_checklist_items` | Add position to checklist items |
| `20261017095800_add_status_to_expenses` | Add status to expenses |
| `20261019093000_add_decided_on_to_decisions` | Add decidedOn to decisions |
| `20261021093700_add_released_on_to_releases` | Add releasedOn to releases |
| `20261023093000_add_meeting_invitations` | Meeting invitations and RSVP, durationMinutes, meeting notification types |

## 16. Environment variables

| Name | Used by | Notes |
|---|---|---|
| `DATABASE_URL` | server, Prisma | PostgreSQL connection string |
| `PORT` | server | default 3001 |
| `JWT_SECRET` | server | long random string; the server refuses to sign tokens without it |
| `RATE_LIMIT_PER_MINUTE` | server | login/register limit per IP, default 30 |

## 17. Error codes

| HTTP | `code` | When |
|---|---|---|
| 400 | `BAD_REQUEST` | zod validation failed or the input is not allowed |
| 401 | `UNAUTHORIZED` | missing, invalid or expired token; wrong login |
| 403 | `FORBIDDEN` | the role or ownership check failed |
| 404 | `NOT_FOUND` | the record, or its parent project, does not exist |
| 409 | `CONFLICT` | a unique name or date is already taken |
| 429 | `RATE_LIMITED` | too many requests from one address |
| 500 | `INTERNAL` | anything else; the real error goes to the log only |

## 18. Manual check list

Before asking for a review, click through each changed feature once.

**Categories**
- [ ] Add one category with only the required fields; add one with every field.
- [ ] Try a value over its limit; the form or the API shows a clear error.
- [ ] Add the same name twice; the second shows the conflict message.
- [ ] Sign in as a member and check the form and Delete are hidden and the API answers 403.

**Tags**
- [ ] Add one tag with only the required fields; add one with every field.
- [ ] Try a value over its limit; the form or the API shows a clear error.
- [ ] Add the same name twice; the second shows the conflict message.
- [ ] Sign in as a second user and check you cannot delete someone else's entry (403).

**Teams**
- [ ] Add one team with only the required fields; add one with every field.
- [ ] Try a value over its limit; the form or the API shows a clear error.
- [ ] Add the same name twice; the second shows the conflict message.
- [ ] Sign in as a member and check the form and Delete are hidden and the API answers 403.

**Skills**
- [ ] Add one skill with only the required fields; add one with every field.
- [ ] Try a value over its limit; the form or the API shows a clear error.
- [ ] Add the same name twice; the second shows the conflict message.
- [ ] Sign in as a member and check the form and Delete are hidden and the API answers 403.

**Locations**
- [ ] Add one location with only the required fields; add one with every field.
- [ ] Try a value over its limit; the form or the API shows a clear error.
- [ ] Add the same name twice; the second shows the conflict message.
- [ ] Sign in as a member and check the form and Delete are hidden and the API answers 403.

**Vendors**
- [ ] Add one vendor with only the required fields; add one with every field.
- [ ] Try a value over its limit; the form or the API shows a clear error.
- [ ] Add the same name twice; the second shows the conflict message.
- [ ] Use the status filter; only matching rows stay and the page resets to 1.
- [ ] Sign in as a member and check the form and Delete are hidden and the API answers 403.

**Products**
- [ ] Add one product with only the required fields; add one with every field.
- [ ] Try a value over its limit; the form or the API shows a clear error.
- [ ] Add the same name twice; the second shows the conflict message.
- [ ] Use the lifecycle filter; only matching rows stay and the page resets to 1.
- [ ] Sign in as a member and check the form and Delete are hidden and the API answers 403.

**Announcements**
- [ ] Add one announcement with only the required fields; add one with every field.
- [ ] Try a value over its limit; the form or the API shows a clear error.
- [ ] Use the status filter; only matching rows stay and the page resets to 1.
- [ ] Sign in as a member and check the form and Delete are hidden and the API answers 403.

**Faqs**
- [ ] Add one FAQ with only the required fields; add one with every field.
- [ ] Try a value over its limit; the form or the API shows a clear error.
- [ ] Sign in as a member and check the form and Delete are hidden and the API answers 403.

**Milestones**
- [ ] Add one milestone with only the required fields; add one with every field.
- [ ] Try a value over its limit; the form or the API shows a clear error.
- [ ] Use the status filter; only matching rows stay and the page resets to 1.
- [ ] Sign in as a member and check you cannot delete someone else's entry (403).

**Risks**
- [ ] Add one risk with only the required fields; add one with every field.
- [ ] Try a value over its limit; the form or the API shows a clear error.
- [ ] Use the severity filter; only matching rows stay and the page resets to 1.
- [ ] Sign in as a member and check you cannot delete someone else's entry (403).

**ProjectDocuments**
- [ ] Add one document with only the required fields; add one with every field.
- [ ] Try a value over its limit; the form or the API shows a clear error.
- [ ] Sign in as a member and check you cannot delete someone else's entry (403).

**TimeEntries**
- [ ] Add one time entry with only the required fields; add one with every field.
- [ ] Try a value over its limit; the form or the API shows a clear error.
- [ ] Sign in as a member and check you cannot delete someone else's entry (403).

**Sprints**
- [ ] Add one sprint with only the required fields; add one with every field.
- [ ] Try a value over its limit; the form or the API shows a clear error.
- [ ] Use the status filter; only matching rows stay and the page resets to 1.
- [ ] Sign in as a member and check you cannot delete someone else's entry (403).

**Meetings**
- [ ] Add one meeting with only the required fields; add one with every field.
- [ ] Try a duration under 15 or over 480; the form or the API shows a clear error.
- [ ] Sign in as a member and check you cannot delete someone else's entry (403).
- [ ] Invite a user, then invite the same user again; the second shows the conflict message.
- [ ] Invite a user who already has an overlapping meeting; the invite shows a clear error.
- [ ] Answer Yes/No/Maybe and check the counts and the dashboard number change.
- [ ] Try to answer or change a meeting that already started; a clear error shows.
- [ ] Change the meeting time; every invited user gets a notification.
- [ ] Delete the meeting and check its invitations and answers are gone.

**ChecklistItems**
- [ ] Add one checklist item with only the required fields; add one with every field.
- [ ] Try a value over its limit; the form or the API shows a clear error.
- [ ] Sign in as a member and check you cannot delete someone else's entry (403).

**Expenses**
- [ ] Add one expense with only the required fields; add one with every field.
- [ ] Try a value over its limit; the form or the API shows a clear error.
- [ ] Use the status filter; only matching rows stay and the page resets to 1.
- [ ] Sign in as a member and check you cannot delete someone else's entry (403).

**Decisions**
- [ ] Add one decision with only the required fields; add one with every field.
- [ ] Try a value over its limit; the form or the API shows a clear error.
- [ ] Use the status filter; only matching rows stay and the page resets to 1.
- [ ] Sign in as a member and check you cannot delete someone else's entry (403).

**Releases**
- [ ] Add one release with only the required fields; add one with every field.
- [ ] Try a value over its limit; the form or the API shows a clear error.
- [ ] Use the status filter; only matching rows stay and the page resets to 1.
- [ ] Sign in as a member and check you cannot delete someone else's entry (403).

## 19. Deviations log

| Date | Change | Why |
|---|---|---|
| 2026-12-10 | Generic `ResourceForm` for simple create forms | many modules have the same plain form |
| 2026-12-12 | `createdBy` relations have no cascade | a user with entries cannot be deleted by accident |
| 2026-12-14 | Update schemas are `.partial()` of create | one place to change a rule |
