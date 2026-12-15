import type { RequestContext } from "../interfaces/RequestContext.ts";

/**
 * The service a request comes from, by slug: a service of the installation
 * calling for itself, or the service that forwarded or exchanged its
 * caller's JWT. `undefined` for every other request.
 */
export function productOf(context: RequestContext): string | undefined {
  const principal = context.principal;
  if (principal === undefined || principal.type === "operator") return undefined;
  if (principal.credential.type === "serviceCredential") return principal.id;
  return principal.credential.type === "productJwt" ? principal.credential.product : undefined;
}
