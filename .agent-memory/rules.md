error-handling: Throw AppError via its static factories (notFound/badRequest/conflict/unauthorized/forbidden); never set status codes in services.
response-shape: All responses use envelopes: success {success:true,data} via sendOk/sendPage; errors {success:false,error:{code,message}}.
async-route-wrapping: Wrap every async controller handler in asyncHandler so rejections reach the error middleware.
pagination: List endpoints use paginationQuerySchema and the shared paginate() helper (MAX_PAGE_SIZE cap).
validation: Request input is validated with Zod schemas in each module's *.schema.ts; ZodError becomes 400 BAD_REQUEST.
layering: Modules follow router → controller (Zod parse + response) → service (prisma + AppError); no repository layer.
naming-files: Server modules use <name>.router.ts/.controller.ts/.service.ts/.schema.ts and export named functions.
