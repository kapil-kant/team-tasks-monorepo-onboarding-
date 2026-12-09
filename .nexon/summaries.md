server/src/common/errors/AppError.ts: AppError class with static factories (notFound, badRequest, conflict, unauthorized, forbidden) carrying HTTP status and error code.
server/src/common/http/response.ts: Helpers sendOk and sendPage that wrap responses in the { success, data } envelope.
server/src/common/middleware/errorHandler.ts: Express error middleware mapping AppError and ZodError to the standard error envelope, else 500 INTERNAL.
server/src/common/middleware/asyncHandler.ts: Wraps async route handlers so rejected promises are forwarded to next() for the error handler.
server/src/common/pagination.ts: Shared pagination schema (MAX_PAGE_SIZE, page/pageSize defaults) and paginate() helper returning data/page/pageSize/total.
server/src/common/types.ts: Shared types AuthUser and AuthenticatedRequest (Express Request plus optional user).
server/src/modules/tasks/tasks.router.ts: Express router for task routes, applying authenticate globally and requireRole(ADMIN) for assignment.
server/src/modules/tasks/tasks.controller.ts: Task controllers that parse request via zod schemas and delegate to tasks.service, using sendOk/sendPage.
server/src/modules/tasks/tasks.schema.ts: Zod schemas and inferred input types for task create/status/assign/list, extending paginationQuerySchema.
server/src/app.ts: Express app wiring cors, json, per-module routers under /api, and the final errorHandler.
server/src/modules/labels/labels.service.ts: Label service: paginated label listing, unique-name create with P2002 conflict, cascade delete, task-label add/remove via upsert/deleteMany.
server/src/modules/labels/labels.controller.ts: Label controllers parsing zod schemas and delegating to labels.service via sendOk/sendPage.
server/src/modules/labels/labels.router.ts: Router for /labels (list any user, create/delete admin-only) and /tasks/:taskId/labels add/remove routes.
server/src/modules/labels/labels.schema.ts: Zod schemas and inferred types for label create (name, hex colour), task-label add, and label list query.
server/src/modules/tasks/tasks.service.ts: Task service: Prisma task queries including labels (flattened to Label[]), labelId filter, and getTask existence check.
client/src/api/labels.ts: Client API wrappers for label list/create/delete and adding/removing labels on a task.
client/src/components/TaskRow.tsx: Task list row showing status/assignee/label tags with add/remove label controls and comment link.
client/src/pages/TasksPage.tsx: Project tasks page: task list, status/label filters, admin label management, task label edits, pagination.
