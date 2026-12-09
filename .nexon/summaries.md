server/src/common/errors/AppError.ts: AppError class with static factories (notFound, badRequest, conflict, unauthorized, forbidden) carrying HTTP status and error code.
server/src/common/http/response.ts: Helpers sendOk and sendPage that wrap responses in the { success, data } envelope.
server/src/common/middleware/errorHandler.ts: Express error middleware mapping AppError and ZodError to the standard error envelope, else 500 INTERNAL.
server/src/common/middleware/asyncHandler.ts: Wraps async route handlers so rejected promises are forwarded to next() for the error handler.
server/src/common/pagination.ts: Shared pagination schema (MAX_PAGE_SIZE, page/pageSize defaults) and paginate() helper returning data/page/pageSize/total.
server/src/common/types.ts: Shared types AuthUser and AuthenticatedRequest (Express Request plus optional user).
server/src/modules/tasks/tasks.router.ts: Express router for task routes, applying authenticate globally and requireRole(ADMIN) for assignment.
server/src/modules/tasks/tasks.controller.ts: Task controllers that parse request via zod schemas and delegate to tasks.service, using sendOk/sendPage.
server/src/modules/tasks/tasks.service.ts: Task service doing Prisma queries, existence checks with AppError.notFound, and paginated listing.
server/src/modules/tasks/tasks.schema.ts: Zod schemas and inferred input types for task create/status/assign/list, extending paginationQuerySchema.
server/src/app.ts: Express app wiring cors, json, per-module routers under /api, and the final errorHandler.
server/src/modules/announcements/announcements.service.ts: Announcement service: paginated list with member expiry filtering and pinned-first order, actor-aware get, expiry validation, transactional pin cap.
server/src/modules/announcements/announcements.controller.ts: Announcement controllers parsing zod schemas and delegating to the service; list/get pass req.user, plus a setPinned handler.
server/src/modules/announcements/announcements.schema.ts: Zod schemas/types for announcement create/update/list (with expiresAt) and the setPinned body.
server/src/modules/announcements/announcements.router.ts: Announcement router: authenticate globally, admin-only create/update/pin/delete routes.
