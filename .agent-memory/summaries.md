server/src/common/http/response.ts: Response helpers sendOk/sendPage that wrap payloads in a {success,data} JSON envelope.
server/src/common/errors/AppError.ts: AppError class with static factories (notFound, badRequest, conflict, unauthorized, forbidden) carrying status/code.
server/src/common/middleware/errorHandler.ts: Express error middleware mapping AppError/ZodError/unknown errors to the JSON error envelope.
server/src/common/middleware/asyncHandler.ts: Wrapper that catches rejected promises from async route handlers and forwards to next().
server/src/common/types.ts: Defines AuthUser and AuthenticatedRequest (Request with optional user) shared interfaces.
server/src/common/pagination.ts: Zod pagination query schema, MAX_PAGE_SIZE, and paginate() helper returning PaginatedResult.
server/src/app.ts: Express app wiring JSON/cors middleware, module routers under /api paths, and errorHandler last.
server/src/modules/tasks/tasks.controller.ts: Thin tasks HTTP handlers: parse Zod input and delegate to tasksService, responding via sendOk/sendPage.
server/src/modules/tasks/tasks.service.ts: Task business logic using prisma directly: list/get/create/updateStatus/assign with AppError and paginate.
server/src/modules/tasks/tasks.router.ts: Tasks Express router: authenticate all routes, asyncHandler-wrapped handlers, requireRole(ADMIN) for assign.
server/src/modules/tasks/tasks.schema.ts: Zod schemas and inferred input types for task create/status/assign/list query.
server/src/lib/password.ts: bcrypt hash/compare helpers with SALT_ROUNDS 10, exporting MAX_PASSWORD_BYTES=72 and rejecting/refusing passwords over that byte limit.
server/src/modules/auth/auth.schema.ts: Zod register/login schemas and input types; register password requires 8+ chars and at most MAX_PASSWORD_BYTES bytes.
