error-handling: Throw AppError static factories (notFound/badRequest/conflict/unauthorized/forbidden); never send error responses directly from handlers.
response-shape: Responses use { success: true, data } (sendOk) or { success: false, error: { code, message } }; use these helpers.
async-route-wrapping: Wrap every async controller in asyncHandler so errors propagate to errorHandler.
pagination: List endpoints use paginationQuerySchema and paginate(), returning { data, page, pageSize, total }.
module-layering: Each feature is a module folder with router → controller → service → prisma; only services touch Prisma.
validation: Define zod schemas in *.schema.ts and export z.infer input types; controllers call schema.parse on req.body/req.query.
routing-auth: Routers apply authenticate via router.use; role-restricted routes add requireRole(Role.X) middleware.
module-naming: Module files are named <module>.router.ts, .controller.ts, .service.ts, .schema.ts under src/modules/<module>/.
admin-bootstrap: The only way to grant Role.ADMIN is server/prisma/seed.ts (npm run db:seed); public register() always creates MEMBER.
