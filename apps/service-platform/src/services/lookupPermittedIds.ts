import { lookupResources } from "@fundusstack/authz";
import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";
import { AUTHORIZATION_CONSISTENCY } from "../constants/AUTHORIZATION_CONSISTENCY.ts";
import type { ILookupPermittedIdsArgs } from "../interfaces/ILookupPermittedIdsArgs.ts";
import { subjectOf } from "./subjectOf.ts";
import { spiceDbFailure } from "./spiceDbFailure.ts";
import { useSpiceDb } from "../clients/useSpiceDb.ts";

/**
 * The ids of the resources of a type the request's principal may use with
 * a permission (SpiceDB `LookupResources`), for lists: the repository reads
 * only rows with these ids (ADR G-0011 §7.4.8). Empty for a principal
 * without a subject in the tenant.
 */
export async function lookupPermittedIds(
  context: IRequestContext,
  input: ILookupPermittedIdsArgs,
): Promise<IResult<string[], IRequestError>> {
  const subject = subjectOf(context);
  if (subject === undefined) return ok([]);
  const ids = await lookupResources(useSpiceDb(), {
    resourceType: input.resourceType,
    permission: input.permission,
    subject,
    consistency: AUTHORIZATION_CONSISTENCY,
  });
  return ids.isOk ? ids : err(spiceDbFailure(ids.error));
}
