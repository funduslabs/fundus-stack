import { lookupResources } from "@fundusstack/server-sdk/spicedb";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";
import type { IListVisibility } from "../interfaces/IListVisibility.ts";
import type { ILookupPermittedIdsArgs } from "../interfaces/ILookupPermittedIdsArgs.ts";
import { AUTHORIZATION_CONSISTENCY } from "../constants/AUTHORIZATION_CONSISTENCY.ts";
import { countAuthzCheck } from "./countAuthzCheck.ts";
import { subjectOf } from "./subjectOf.ts";
import { spiceDbFailure } from "./spiceDbFailure.ts";
import { useSpiceDb } from "../clients/useSpiceDb.ts";
import { usePlatformConfig } from "../clients/usePlatformConfig.ts";

/**
 * Which rows of a list the request's principal may see: SpiceDB
 * `LookupResources` reads at most one id more than `lists.lookupLimit`;
 * up to the limit the list reads only those ids, above it (`checked`) it
 * reads the tenant's rows and checks them in bulk (`readVisibleRows`).
 * No ids for a principal without a subject in the tenant.
 *
 * @param context - The request context with the principal and the tenant.
 * @param input - The resource type and the permission on it.
 * @returns The visibility, or the error of SpiceDB.
 */
export async function lookupListVisibility(
  context: IRequestContext,
  input: ILookupPermittedIdsArgs,
): Promise<IResult<IListVisibility, IRequestError>> {
  const subject = subjectOf(context);
  if (subject === undefined) return ok({ kind: "ids", ids: [] });
  const { lookupLimit } = usePlatformConfig().lists;
  countAuthzCheck("lookup", AUTHORIZATION_CONSISTENCY);
  const ids = await lookupResources(useSpiceDb(), {
    resourceType: input.resourceType,
    permission: input.permission,
    subject,
    // One more than the limit tells whether more follow. The platform's definitions have no caveats,
    // so no conditional answer is left out of the count.
    limit: lookupLimit + 1,
    consistency: AUTHORIZATION_CONSISTENCY,
  });
  if (!ids.isOk) return err(spiceDbFailure(ids.error));
  return ok(ids.value.length > lookupLimit ? { kind: "checked" } : { kind: "ids", ids: ids.value });
}
