import { type IResult, ok } from "@fundusstack/core";
import type { LookupSubjectsInput } from "../interfaces/LookupSubjectsInput.ts";
import type { LookupSubjectsLine } from "../interfaces/LookupSubjectsLine.ts";
import type { SpiceDbContext } from "../interfaces/SpiceDbContext.ts";
import type { SpiceDbError } from "../interfaces/SpiceDbError.ts";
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
  context: SpiceDbContext,
  input: LookupSubjectsInput,
): Promise<IResult<string[], SpiceDbError>> {
  const results = await streamSpiceDb<NonNullable<LookupSubjectsLine["result"]>>(context, {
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
