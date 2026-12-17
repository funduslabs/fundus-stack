import { lookupResources } from "@fundusstack/authz";
import type { RequestContext } from "../interfaces/RequestContext.ts";
import { authorizationConsistency } from "../constants/authorizationConsistency.ts";
import type { PermittedResourcesInput } from "../interfaces/PermittedResourcesInput.ts";
import { subjectOf } from "./subjectOf.ts";
import { unwrapSpiceDb } from "./unwrapSpiceDb.ts";

/**
 * The ids of the resources of a type the request's principal may use with
 * a permission (SpiceDB `LookupResources`), for lists: the repository reads
 * only rows with these ids (ADR G-0011 §7.4.8). Empty for a principal
 * without a subject in the tenant.
 */
export async function lookupPermittedIds(
  context: RequestContext,
  input: PermittedResourcesInput,
): Promise<string[]> {
  const subject = subjectOf(context);
  if (subject === undefined) return [];
  return unwrapSpiceDb(
    await lookupResources(context, {
      resourceType: input.resourceType,
      permission: input.permission,
      subject,
      consistency: authorizationConsistency,
    }),
  );
}
