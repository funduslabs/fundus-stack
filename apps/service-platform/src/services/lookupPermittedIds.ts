import { lookupResources } from "@fundusstack/server-sdk/spicedb";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";
import { AUTHORIZATION_CONSISTENCY } from "../constants/AUTHORIZATION_CONSISTENCY.ts";
import type { ILookupPermittedIdsArgs } from "../interfaces/ILookupPermittedIdsArgs.ts";
import { countAuthzCheck } from "./countAuthzCheck.ts";
import { subjectOf } from "./subjectOf.ts";
import { spiceDbFailure } from "./spiceDbFailure.ts";
import { useSpiceDb } from "../clients/useSpiceDb.ts";

/**
 * The ids of the resources of a type the request's principal may use with
 * a permission (SpiceDB `LookupResources`), for lists: the repository reads
 * only rows with these ids. Empty for a principal without a subject in the
 * tenant.
 *
 * @param context - The request context with the principal and the tenant.
 * @param input - The resource type and the permission on it.
 * @returns The ids of the permitted resources, or the error of SpiceDB.
 */
export async function lookupPermittedIds(
  context: IRequestContext,
  input: ILookupPermittedIdsArgs,
): Promise<IResult<string[], IRequestError>> {
  const subject = subjectOf(context);
  if (subject === undefined) return ok([]);
  countAuthzCheck("lookup", AUTHORIZATION_CONSISTENCY);
  const ids = await lookupResources(useSpiceDb(), {
    resourceType: input.resourceType,
    permission: input.permission,
    subject,
    consistency: AUTHORIZATION_CONSISTENCY,
  });
  return ids.isOk ? ids : err(spiceDbFailure(ids.error));
}
