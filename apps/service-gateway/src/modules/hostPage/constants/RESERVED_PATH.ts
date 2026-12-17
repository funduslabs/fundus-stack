/**
 * The paths the host never answers: the API, the module files, the
 * OpenAPI documents, the paths for the gateway alone and the services' own
 * endpoints. Everything else is a file of the host or a page of its router.
 */
export const RESERVED_PATH =
  /^\/(?:api|_modules|_openapi|_internal|\.well-known|health)(?:[/.]|$)|^\/version$/u;
