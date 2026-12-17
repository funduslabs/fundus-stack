import { FundusError } from "@fundusstack/core";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { findRegisteredProduct } from "../../../shared/products/findRegisteredProduct.ts";
import type { RegisteredProduct } from "../../../shared/products/interfaces/RegisteredProduct.ts";

/**
 * The service whose credential makes the request: only that says which
 * service confirms a deletion (`403` `forbidden` for every other principal).
 */
export function confirmingServiceOf(context: RequestContext): RegisteredProduct {
  const principal = context.principal;
  const service =
    principal?.type === "service_account" && principal.credential.type === "serviceCredential"
      ? findRegisteredProduct(context, principal.id)
      : undefined;
  if (service === undefined)
    throw new FundusError("forbidden", "Only the credential of a service confirms a deletion.", {
      status: 403,
    });
  return service;
}
