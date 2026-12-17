import { FundusError } from "@fundusstack/core";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { findRegisteredProduct } from "../../../shared/products/findRegisteredProduct.ts";

/**
 * The slug of the service of the installation whose own credential (client
 * credentials) makes the request: only that says below which slug its
 * gateway routes are, never the body. Every other principal, a user, a
 * service account and a service acting for a caller included, is `403`
 * `forbidden`.
 */
export function routingServiceOf(context: RequestContext): string {
  const principal = context.principal;
  const service =
    principal?.type === "service_account" && principal.credential.type === "serviceCredential"
      ? findRegisteredProduct(context, principal.id)
      : undefined;
  if (service === undefined) {
    throw new FundusError("forbidden", "Only the credential of a service manages its gateway routes.", {
      status: 403,
    });
  }
  return service.slug;
}
