# Team Tasks

Small app to track tasks per project.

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
