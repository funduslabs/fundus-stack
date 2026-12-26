import { collectBracketParameters } from "./collectBracketParameters.ts";

/**
 * Reads `filter[<field>]=a,b` members of a validated query into
 * `{ field: ["a", "b"] }` (equality; comma means any of). Which filters exist
 * is decided by the route's query schema, which rejects the others.
 * `filter[search]` comes back as one value per comma part; join it when the
 * search text may contain commas.
 *
 * @param query - The validated query of the request.
 * @returns The values of every filter by field name.
 */
export function parseFilters(query: Readonly<Record<string, unknown>>): Record<string, string[]> {
  return collectBracketParameters(query, "filter");
}
