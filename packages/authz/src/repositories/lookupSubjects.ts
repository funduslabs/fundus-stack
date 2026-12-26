import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { ILookupSubjectsArgs } from "../interfaces/ILookupSubjectsArgs.ts";
import type { ILookupSubjectsLine } from "../interfaces/ILookupSubjectsLine.ts";
import type { ISpiceDbContext } from "../interfaces/ISpiceDbContext.ts";
import type { ISpiceDbError } from "../interfaces/ISpiceDbError.ts";
import { streamSpiceDb } from "./streamSpiceDb.ts";
import { toApiConsistency } from "../services/toApiConsistency.ts";
import { toApiObject } from "../services/toApiObject.ts";

/**
 * Lists the ids of the subjects of a type that have a permission or
 * relation on one resource, e.g. the owners of a tenant. Conditional
 * answers and wildcards are left out.
 *
 * @param context - The connection to SpiceDB.
 * @param input - The resource, permission and subject type.
 * @returns The ids, or the `SpiceDbError` of the call.
 */
export async function lookupSubjects(
  context: ISpiceDbContext,
  input: ILookupSubjectsArgs,
): Promise<IResult<string[], ISpiceDbError>> {
  const results = await streamSpiceDb<NonNullable<ILookupSubjectsLine["result"]>>(context, {
    path: "/v1/permissions/subjects",
    body: {
      consistency: toApiConsistency(input.consistency),
      resource: toApiObject(input.resource),
      permission: input.permission,
      subjectObjectType: input.subjectType,
    },
  });
  if (!results.isOk) return results;
  return ok(
    results.value.flatMap(({ subject }) => {
      if (subject === undefined || subject.subjectObjectId === "*") return [];
      if (subject.permissionship === "LOOKUP_PERMISSIONSHIP_CONDITIONAL_PERMISSION") return [];
      return [subject.subjectObjectId];
    }),
  );
}
