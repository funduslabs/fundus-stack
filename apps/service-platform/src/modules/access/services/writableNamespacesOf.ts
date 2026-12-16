import { lookupPermittedIds } from "../../../shared/authorization/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";

/**
 * The namespaces of products whose relationships the request's principal
 * may write, as SpiceDB holds them
 * (`product_namespace:<namespace>#writer`); none for a person.
 */
export function writableNamespacesOf(context: RequestContext): Promise<string[]> {
  return lookupPermittedIds(context, { resourceType: "product_namespace", permission: "write" });
}
