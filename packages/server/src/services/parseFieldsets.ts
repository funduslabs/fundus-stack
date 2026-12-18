import { collectBracketParameters } from "./collectBracketParameters.ts";

/**
 * Reads sparse fieldsets, `fields[<type>]=a,b`, from a validated query into
 * `{ type: ["a", "b"] }`.
 */
export function parseFieldsets(query: Readonly<Record<string, unknown>>): Record<string, string[]> {
  return collectBracketParameters(query, "fields");
}
