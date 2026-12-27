/**
 * The health checks and the version of a service, `/api/<slug>/v<N>/health/…`
 * and `/api/<slug>/v<N>/version`: for the installation, never for the public
 * address of the service, whatever its document says.
 */
export const INTERNAL_OPERATION_PATH = /^\/api\/[^/]+\/v\d+\/(?:health(?:\/|$)|version$)/u;
