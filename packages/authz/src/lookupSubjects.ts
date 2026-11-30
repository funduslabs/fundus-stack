import { callSpiceDb } from "./callSpiceDb.ts";
import type { LookupSubjectsInput } from "./interfaces/LookupSubjectsInput.ts";
import type { LookupSubjectsLine } from "./interfaces/LookupSubjectsLine.ts";
import type { SpiceDbContext } from "./interfaces/SpiceDbContext.ts";
import { toApiConsistency } from "./toApiConsistency.ts";
import { toApiObject } from "./toApiObject.ts";

/**
 * Lists the ids of the subjects of a type that have a permission or
 * relation on one resource, e.g. the owners of a tenant. Conditional
 * answers and wildcards are left out.
 */
export async function lookupSubjects(context: SpiceDbContext, input: LookupSubjectsInput): Promise<string[]> {
  const text = await callSpiceDb(context, {
    path: "/v1/permissions/subjects",
    body: {
      consistency: toApiConsistency(input.consistency),
      resource: toApiObject(input.resource),
      permission: input.permission,
      subjectObjectType: input.subjectType,
    },
  });
  const lines = text
    .split("\n")
    .filter((line) => line.trim() !== "")
    .map((line) => JSON.parse(line) as LookupSubjectsLine);
  return lines.flatMap((line) => {
    if (line.error !== undefined) throw new Error(`SpiceDB lookup failed: ${line.error.message ?? ""}`);
    const subject = line.result?.subject;
    if (subject === undefined || subject.subjectObjectId === "*") return [];
    if (subject.permissionship === "LOOKUP_PERMISSIONSHIP_CONDITIONAL_PERMISSION") return [];
    return [subject.subjectObjectId];
  });
}
