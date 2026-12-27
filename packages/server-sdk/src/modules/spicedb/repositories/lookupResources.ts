import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { ILookupResourcesLine } from "../interfaces/ILookupResourcesLine.ts";
import type { ILookupResourcesArgs } from "../interfaces/ILookupResourcesArgs.ts";
import type { ISpiceDbContext } from "../interfaces/ISpiceDbContext.ts";
import type { ISpiceDbError } from "../interfaces/ISpiceDbError.ts";
import { streamSpiceDb } from "./streamSpiceDb.ts";
import { toApiConsistency } from "../services/toApiConsistency.ts";
import { toApiSubject } from "../services/toApiSubject.ts";

/** The largest `optionalLimit` SpiceDB accepts in one request. */
const MAX_REQUEST_LIMIT = 1000;

/**
 * Lists the ids of the resources of a type a subject has a permission on,
 * for lists with few visible resources, at most `limit` of them. Conditional
 * answers are left out (and still count towards `limit`). A `limit` above
 * the 1000 SpiceDB takes per request is read in several requests along
 * SpiceDB's cursor.
 *
 * @param context - The connection to SpiceDB.
 * @param input - The resource type, permission, subject and limit.
 * @returns The ids, or the `SpiceDbError` of the call.
 */
export async function lookupResources(
  context: ISpiceDbContext,
  input: ILookupResourcesArgs,
): Promise<IResult<string[], ISpiceDbError>> {
  const read =
    input.limit === undefined
      ? await readResources(context, input, { requestLimit: undefined, cursor: undefined })
      : await readResourcesUpTo(context, input, input.limit);
  if (!read.isOk) return read;
  return ok(
    read.value
      .filter((result) => result.permissionship !== "LOOKUP_PERMISSIONSHIP_CONDITIONAL_PERMISSION")
      .map((result) => result.resourceObjectId),
  );
}

/** At most `limit` results of `LookupResources`, in requests of at most 1000 along SpiceDB's cursor. */
async function readResourcesUpTo(
  context: ISpiceDbContext,
  input: ILookupResourcesArgs,
  limit: number,
): Promise<IResult<NonNullable<ILookupResourcesLine["result"]>[], ISpiceDbError>> {
  const results: NonNullable<ILookupResourcesLine["result"]>[] = [];
  let cursor: string | undefined;
  while (results.length < limit) {
    const requestLimit = Math.min(limit - results.length, MAX_REQUEST_LIMIT);
    const read = await readResources(context, input, { requestLimit, cursor });
    if (!read.isOk) return read;
    results.push(...read.value);
    cursor = read.value.at(-1)?.afterResultCursor?.token;
    if (read.value.length < requestLimit || cursor === undefined) break;
  }
  return ok(results);
}

/** One request of `LookupResources`: at most `requestLimit` results, after `cursor`. */
function readResources(
  context: ISpiceDbContext,
  input: ILookupResourcesArgs,
  page: { readonly requestLimit: number | undefined; readonly cursor: string | undefined },
): Promise<IResult<NonNullable<ILookupResourcesLine["result"]>[], ISpiceDbError>> {
  return streamSpiceDb<NonNullable<ILookupResourcesLine["result"]>>(context, {
    path: "/v1/permissions/resources",
    body: {
      consistency: toApiConsistency(input.consistency),
      resourceObjectType: input.resourceType,
      permission: input.permission,
      subject: toApiSubject(input.subject),
      ...(page.requestLimit === undefined ? {} : { optionalLimit: page.requestLimit }),
      ...(page.cursor === undefined ? {} : { optionalCursor: { token: page.cursor } }),
    },
  });
}
