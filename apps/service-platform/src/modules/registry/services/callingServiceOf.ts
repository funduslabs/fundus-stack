import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { findRegisteredProduct } from "../../../services/findRegisteredProduct.ts";

/**
 * The slug of the service of the installation whose own credential (client
 * credentials) makes the request: only that says whose
 * gateway routes and certificate authorities of addresses it manages, never
 * the body. Every other principal, a user, a
 * service account and a service acting for a caller included, is `403`
 * `forbidden`.
 *
 * @param context - The request context with its principal.
 * @returns The slug of the service, or the `403`.
 */
export function callingServiceOf(context: IRequestContext): IResult<string, IRequestError> {
  const principal = context.principal;
  const service =
    principal?.type === "service_account" && principal.credential.type === "serviceCredential"
      ? findRegisteredProduct(principal.id)
      : undefined;
  if (service === undefined) {
    return err({
      code: "forbidden",
      detail: "Only the credential of a service of the installation may do this.",
    });
  }
  return ok(service.slug);
}
