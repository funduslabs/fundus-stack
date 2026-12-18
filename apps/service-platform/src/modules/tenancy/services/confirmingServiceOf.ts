import { err, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { findRegisteredProduct } from "../../../services/findRegisteredProduct.ts";
import type { RegisteredProduct } from "../../../interfaces/RegisteredProduct.ts";

/**
 * The service whose credential makes the request: only that says which
 * service confirms a deletion (`403` `forbidden` for every other principal).
 *
 * @param context - The request context.
 * @returns The service, or the `403` of another principal.
 */
export function confirmingServiceOf(context: RequestContext): IResult<RegisteredProduct, RequestError> {
  const principal = context.principal;
  const service =
    principal?.type === "service_account" && principal.credential.type === "serviceCredential"
      ? findRegisteredProduct(context, principal.id)
      : undefined;
  if (service === undefined) {
    return err({ code: "forbidden", detail: "Only the credential of a service confirms a deletion." });
  }
  return ok(service);
}
