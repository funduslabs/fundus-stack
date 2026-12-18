import { type IResult, ok } from "@fundusstack/core";
import type { ILookupResourcesLine } from "../interfaces/ILookupResourcesLine.ts";
import type { ILookupResourcesArgs } from "../interfaces/ILookupResourcesArgs.ts";
import type { ISpiceDbContext } from "../interfaces/ISpiceDbContext.ts";
import type { ISpiceDbError } from "../interfaces/ISpiceDbError.ts";
import { streamSpiceDb } from "./streamSpiceDb.ts";
import { toApiConsistency } from "../services/toApiConsistency.ts";
import { toApiSubject } from "../services/toApiSubject.ts";

/**
 * Lists the ids of the resources of a type a subject has a permission on,
 * for lists with few visible resources (ADR G-0011 §7.4.8). Conditional
 * answers are left out.
 *
 * @param context - The connection to SpiceDB.
 * @param input - The resource type, permission and subject.
 * @returns The ids, or the `SpiceDbError` of the call.
 */
export async function lookupResources(
  context: ISpiceDbContext,
  input: ILookupResourcesArgs,
): Promise<IResult<string[], ISpiceDbError>> {
  const results = await streamSpiceDb<NonNullable<ILookupResourcesLine["result"]>>(context, {
    path: "/v1/permissions/resources",
    body: {
      consistency: toApiConsistency(input.consistency),
      resourceObjectType: input.resourceType,
      permission: input.permission,
      subject: toApiSubject(input.subject),
    },
  });
  if (!results.isOk) return results;
  return ok(
    results.value
      .filter((result) => result.permissionship !== "LOOKUP_PERMISSIONSHIP_CONDITIONAL_PERMISSION")
      .map((result) => result.resourceObjectId),
  );
}
