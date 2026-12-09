# CLAUDE.md — Team Tasks

> **Reminder:** every user-visible change must also update `docs/knowledge-base/` (edit the affected article, or add a new article for a new feature).

## 1. Layout
Monorepo with `client/` (React+Vite) and `server/` (Express+Prisma) packages at the root.
- Server modules live under `server/src/modules/<module>/` (router → controller → service).
- Request bodies are checked with zod schemas in `<module>.schema.ts`.
- Client pages under `client/src/pages/`, API clients under `client/src/api/`.

## 2. API rules
- Every response uses `sendOk(res, data)` from `server/src/common/http/response.ts`: `{ "success": true, "data": ... }`.
- Errors: throw `AppError` (`server/src/common/errors/AppError.ts`); the error middleware turns it into `{ "success": false, "error": { "code", "message" } }`.
- Never call Prisma from a controller; only services use `prisma`.

## 3. Database rules
- Every change to `server/prisma/schema.prisma` needs a new migration folder in `server/prisma/migrations/`.
- Folder name: `<yyyyMMddHHmmss>_<snake_case_name>/migration.sql`, written by hand in the same style as the existing ones.
- Never edit an old migration.
- Enum fields are native Prisma enums.

## 4. Client rules
- Calls go through `client/src/api/client.ts` (axios, base `/api`), one file per module.
- Shared types live in `client/src/types.ts`.
