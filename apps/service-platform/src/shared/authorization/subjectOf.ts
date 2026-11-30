import type { SubjectReference } from "../clients/spicedb/index.ts";
import type { RequestContext } from "../interfaces/RequestContext.ts";

/**
 * The SpiceDB subject of the request's principal inside its tenant: its
 * user or service account, or `undefined` when it has none there (no
 * principal, an operator, who holds no rights in any tenant, ADR G-0012
 * §2.4, or a product with its credential, which only the operations for
 * products accept).
 */
export function subjectOf(context: RequestContext): SubjectReference | undefined {
  const principal = context.principal;
  if (principal === undefined || principal.type === "operator" || principal.type === "product")
    return undefined;
  if (principal.tenantId !== context.tenant?.id) return undefined;
  return { type: principal.type, id: principal.id };
}
