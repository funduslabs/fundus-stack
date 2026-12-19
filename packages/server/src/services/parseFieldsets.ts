import { collectBracketParameters } from "./collectBracketParameters.ts";

/**
 * Reads sparse fieldsets, `fields[<type>]=a,b`, from a validated query into
 * `{ type: ["a", "b"] }`.
 *
 * @param query - The validated query of the request.
 * @returns The requested field names by resource type.
 */
export function parseFieldsets(query: Readonly<Record<string, unknown>>): Record<string, string[]> {
  return collectBracketParameters(query, "fields");
}
