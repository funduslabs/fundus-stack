import type { LookupResourcesLine } from "./interfaces/LookupResourcesLine.ts";
import { callSpiceDb } from "./callSpiceDb.ts";
import type { LookupResourcesInput } from "./interfaces/LookupResourcesInput.ts";
import type { SpiceDbContext } from "./interfaces/SpiceDbContext.ts";
import { toApiConsistency } from "./toApiConsistency.ts";
import { toApiSubject } from "./toApiSubject.ts";

/**
 * Lists the ids of the resources of a type a subject has a permission on,
 * for lists with few visible resources (ADR G-0011 §7.4.8). Conditional
 * answers are left out.
 */
export async function lookupResources(
  context: SpiceDbContext,
  input: LookupResourcesInput,
): Promise<string[]> {
  const text = await callSpiceDb(context, {
    path: "/v1/permissions/resources",
    body: {
      consistency: toApiConsistency(input.consistency),
      resourceObjectType: input.resourceType,
      permission: input.permission,
      subject: toApiSubject(input.subject),
    },
  });
  const lines = text
    .split("\n")
    .filter((line) => line.trim() !== "")
    .map((line) => JSON.parse(line) as LookupResourcesLine);
  return lines.flatMap((line) => {
    if (line.error !== undefined) throw new Error(`SpiceDB lookup failed: ${line.error.message ?? ""}`);
    const result = line.result;
    if (result === undefined || result.permissionship === "LOOKUP_PERMISSIONSHIP_CONDITIONAL_PERMISSION")
      return [];
    return [result.resourceObjectId];
  });
}
