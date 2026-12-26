import type { ISubjectReference } from "@fundusstack/server-sdk/spicedb";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";

/**
 * The SpiceDB subject of the request's principal inside its tenant: its
 * user or service account (a service of the installation is a service
 * account whose id is its slug), or `undefined` when it has none there (no
 * principal, or an operator or the service that manages the demos, who hold
 * no rights in any tenant).
 *
 * @param context - The request context with the principal and the tenant.
 * @returns The subject reference, or `undefined`.
 */
export function subjectOf(context: IRequestContext): ISubjectReference | undefined {
  const principal = context.principal;
  if (principal === undefined || principal.type === "operator") return undefined;
  if (principal.tenantId === undefined || principal.tenantId !== context.tenant?.id) return undefined;
  return { type: principal.type, id: principal.id };
}
