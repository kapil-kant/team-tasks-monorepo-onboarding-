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
server/src/modules/tasks/tasks.service.ts: Task service: Prisma queries, follow/unfollow, follower metadata on listings, and follower status-change notifications.
server/src/modules/comments/comments.service.ts: Comment service: paginated listing and comment creation notifying followers plus assignee (deduped, author excluded).
client/src/pages/FollowedTasksPage.tsx: Page listing the tasks the signed-in user follows, most recently followed first, with paging.
