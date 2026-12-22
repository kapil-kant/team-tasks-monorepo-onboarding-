# Team Tasks

Small app to track tasks per project, with login, roles, assignees and comments.

| Folder | What |
|---|---|
| `client/` | React + Vite UI |
| `server/` | Express + Prisma API (PostgreSQL) |
| `docs/knowledge-base/` | User help articles |

## Run
1. `docker compose up -d db`
2. `cp .env.example server/.env`
3. `npm run db:migrate`
4. `npm run dev:server` and `npm run dev:client`
5. Open the app and sign up. New accounts are members.
6. Provision the admin: from `server/` run `ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD=<strong password> npm run db:seed`.
