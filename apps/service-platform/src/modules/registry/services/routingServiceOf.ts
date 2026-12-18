import { err, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { findRegisteredProduct } from "../../../services/findRegisteredProduct.ts";

/**
 * The slug of the service of the installation whose own credential (client
 * credentials) makes the request: only that says below which slug its
 * gateway routes are, never the body. Every other principal, a user, a
 * service account and a service acting for a caller included, is `403`
 * `forbidden`.
 *
 * @param context - The request context with its principal.
 * @returns The slug of the service, or the `403`.
 */
export function routingServiceOf(context: RequestContext): IResult<string, RequestError> {
  const principal = context.principal;
  const service =
    principal?.type === "service_account" && principal.credential.type === "serviceCredential"
      ? findRegisteredProduct(context, principal.id)
      : undefined;
  if (service === undefined) {
    return err({ code: "forbidden", detail: "Only the credential of a service manages its gateway routes." });
  }
  return ok(service.slug);
}
