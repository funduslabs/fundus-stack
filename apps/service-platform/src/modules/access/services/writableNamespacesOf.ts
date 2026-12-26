import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { lookupPermittedIds } from "../../../services/lookupPermittedIds.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { ownCustomerServiceSlugOf } from "./ownCustomerServiceSlugOf.ts";

/**
 * The namespaces whose relationships the request's principal may write: of
 * products, as SpiceDB holds them (`product_namespace:<namespace>#writer`),
 * and for the account of a customer service its slug (`x-invoices`, whose
 * types are `x-invoices/…`); none for a person.
 *
 * @param context - The request.
 * @returns The namespaces, or why they could not be read.
 */
export async function writableNamespacesOf(
  context: IRequestContext,
): Promise<IResult<string[], IRequestError>> {
  const namespaces = await lookupPermittedIds(context, {
    resourceType: "product_namespace",
    permission: "write",
  });
  if (!namespaces.isOk) return namespaces;
  const slug = await ownCustomerServiceSlugOf(context);
  if (!slug.isOk) return slug;
  return ok(slug.value === undefined ? namespaces.value : [...namespaces.value, slug.value]);
}
