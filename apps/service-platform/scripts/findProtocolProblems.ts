/** The values of `x-fundus-protocol` this service uses (policy 08 § 8.3 (2)). */
const PROTOCOLS: ReadonlySet<string> = new Set([
  "https://openid.net/specs/openid-connect-discovery-1_0.html",
  "https://www.rfc-editor.org/rfc/rfc8414",
  "https://www.rfc-editor.org/rfc/rfc9728",
  "https://datatracker.ietf.org/doc/draft-ietf-oauth-v2-1/",
  "https://www.rfc-editor.org/rfc/rfc7591",
  "https://www.rfc-editor.org/rfc/rfc7009",
  "https://www.rfc-editor.org/rfc/rfc7517",
  "https://openid.net/specs/openid-connect-core-1_0.html",
  "https://html.spec.whatwg.org/multipage/server-sent-events.html",
  "fundus-openapi",
]);

/**
 * Paths that are not JSON:API yet and implement no protocol: FUN-250 moves
 * health and version, FUN-251 turns the others into JSON:API.
 */
const NOT_YET_JSON_API: ReadonlySet<string> = new Set([
  "/health/live",
  "/health/ready",
  "/version",
  "/api/platform/v1/auth/invitations/accept",
  "/api/platform/v1/authz/evaluations",
  "/api/platform/v1/authz/relationships",
  "/api/platform/v1/authz/resources",
]);

/** The parts of an operation that say which format it speaks. */
export interface FormatOfOperation {
  /** The protocol the operation implements instead of JSON:API. */
  "x-fundus-protocol"?: string;
  /** The request body by media type. */
  requestBody?: { content?: Record<string, unknown> };
  /** The responses by status. */
  responses?: Record<string, { content?: Record<string, unknown> }>;
}

/** Whether the operation documents a request or successful response that is not JSON:API. */
function leavesJsonApi({ requestBody, responses = {} }: FormatOfOperation): boolean {
  const successful = Object.entries(responses).filter(([status]) => status.startsWith("2"));
  const bodies = [requestBody, ...successful.map(([, response]) => response)];
  return bodies.some((body) =>
    Object.keys(body?.content ?? {}).some((mediaType) => mediaType !== "application/vnd.api+json"),
  );
}

/**
 * The problems with `x-fundus-protocol` of one operation: a value that is
 * not of the table, or none on an operation below `/.well-known/` or one
 * that does not speak JSON:API.
 */
export function findProtocolProblems(path: string, operation: FormatOfOperation): string[] {
  const protocol = operation["x-fundus-protocol"];
  if (protocol !== undefined) {
    return PROTOCOLS.has(protocol) ? [] : [`has the unknown x-fundus-protocol ${protocol}.`];
  }
  const needed =
    path.startsWith("/.well-known/") || (!NOT_YET_JSON_API.has(path) && leavesJsonApi(operation));
  return needed ? ["has no x-fundus-protocol."] : [];
}
