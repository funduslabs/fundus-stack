import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { findRegisteredProduct } from "../../../services/findRegisteredProduct.ts";
import type { IRegisteredProduct } from "../../../interfaces/IRegisteredProduct.ts";

/**
 * The service whose credential makes the request: only that says which
 * service confirms a deletion (`403` `forbidden` for every other principal).
 *
 * @param context - The request context.
 * @returns The service, or the `403` of another principal.
 */
export function confirmingServiceOf(context: IRequestContext): IResult<IRegisteredProduct, IRequestError> {
  const principal = context.principal;
  const service =
    principal?.type === "service_account" && principal.credential.type === "serviceCredential"
      ? findRegisteredProduct(principal.id)
      : undefined;
  if (service === undefined) {
    return err({ code: "forbidden", detail: "Only the credential of a service confirms a deletion." });
  }
  return ok(service);
}
