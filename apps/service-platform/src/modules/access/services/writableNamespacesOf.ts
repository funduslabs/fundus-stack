import { lookupPermittedIds } from "../../../shared/authorization/lookupPermittedIds.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { ownCustomerServiceSlugOf } from "./ownCustomerServiceSlugOf.ts";

/**
 * The namespaces whose relationships the request's principal may write: of
 * products, as SpiceDB holds them (`product_namespace:<namespace>#writer`),
 * and for the account of a customer service its slug (`x-invoices`, whose
 * types are `x-invoices/…`); none for a person.
 */
export async function writableNamespacesOf(context: RequestContext): Promise<string[]> {
  const namespaces = await lookupPermittedIds(context, {
    resourceType: "product_namespace",
    permission: "write",
  });
  const slug = await ownCustomerServiceSlugOf(context);
  return slug === undefined ? namespaces : [...namespaces, slug];
}
