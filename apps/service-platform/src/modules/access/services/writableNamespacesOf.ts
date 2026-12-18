import { lookupPermittedIds } from "../../../services/lookupPermittedIds.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { ownCustomerServiceSlugOf } from "./ownCustomerServiceSlugOf.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * The namespaces whose relationships the request's principal may write: of
 * products, as SpiceDB holds them (`product_namespace:<namespace>#writer`),
 * and for the account of a customer service its slug (`x-invoices`, whose
 * types are `x-invoices/…`); none for a person.
 */
export async function writableNamespacesOf(context: RequestContext): Promise<string[]> {
  const namespaces = orThrowHttpError(
    await lookupPermittedIds(context, {
      resourceType: "product_namespace",
      permission: "write",
    }),
  );
  const slug = await ownCustomerServiceSlugOf(context);
  return slug === undefined ? namespaces : [...namespaces, slug];
}
