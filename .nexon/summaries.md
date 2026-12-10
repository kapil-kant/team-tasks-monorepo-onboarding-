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
server/src/modules/leave/leave.service.ts: Leave service: UTC working-day/holiday math, vacation balance, create/list/decide/cancel requests, assignee-on-leave check, dashboard counts.
server/src/modules/leave/leave.schema.ts: Zod schemas for creating a leave request, an approve/reject decision, list filters and the balance year query.
server/src/modules/leave/leave.controller.ts: Leave controllers parsing with zod schemas and delegating to leave.service, using sendOk/sendPage.
server/src/modules/leave/leave.router.ts: Express router for /api/leave, authenticate globally, pending list and decisions admin-only, handlers async-wrapped.
server/src/modules/leave/leave.constants.ts: Leave constants: entity label, 20 vacation days per year, reason/note max 500, range cap 366, DAY_MS.
client/src/api/leave.ts: Leave API client: my requests, balance, create, cancel, pending list and decision calls.
client/src/pages/MyLeavePage.tsx: My leave page: shows remaining vacation days, a request form, the member's paged requests and cancel buttons.
client/src/pages/LeaveApprovalsPage.tsx: Admin-only leave approvals page: pending requests with a note box and approve/reject buttons.
server/src/modules/dashboard/dashboard.service.ts: Dashboard service: one Promise.all of count/groupBy calls plus pending leave count (admins) and who is on leave today.
server/src/modules/tasks/tasks.service.ts: Task service: Prisma queries, notFound checks, and assignTask refusing an assignee on approved leave covering the due date.
client/src/types.ts: Shared client types: users, tasks, notifications, dashboard summary and leave request/balance types.
client/src/pages/DashboardPage.tsx: Dashboard page: summary counts, admin-only pending leave requests and the list of who is on leave today.
