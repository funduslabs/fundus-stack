import type { RequestContext } from "../interfaces/RequestContext.ts";

/**
 * The product a request comes from, by slug: the product of a product
 * credential, or the product that forwarded its caller's product JWT.
 * `undefined` for every other request.
 */
export function productOf(context: RequestContext): string | undefined {
  const principal = context.principal;
  if (principal === undefined || principal.type === "operator") return undefined;
  if (principal.type === "product") return principal.id;
  return principal.credential.type === "productJwt" ? principal.credential.product : undefined;
}
