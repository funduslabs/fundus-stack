import { getQuery, type H3Event } from "h3";
import type { z } from "zod";
import { createValidationError } from "../jsonApi/createValidationError.ts";
import { assertDeclaredParameters } from "../validation/assertDeclaredParameters.ts";
import { lastValueOfRepeated } from "../validation/lastValueOfRepeated.ts";
import type { QueryValidationInput } from "./interfaces/QueryValidationInput.ts";

/**
 * Reads the query parameters of a file route. A parameter the schema does
 * not declare is a `400` with `source.parameter` (unless
 * `unknownParameters` is `ignore`); a repeated parameter counts with its
 * last value unless the schema declares an array; a value that does not
 * match is a `400` with one error per issue.
 */
export async function readValidatedQuery<TOutput>(
  event: H3Event,
  input: QueryValidationInput<z.ZodType<TOutput>>,
): Promise<TOutput> {
  const query = getQuery(event);
  if (input.unknownParameters !== "ignore") {
    assertDeclaredParameters({ query, schema: input.schema });
  }
  const result = await input.schema.safeParseAsync(lastValueOfRepeated({ query, schema: input.schema }));
  if (result.success) return result.data;
  throw createValidationError({ issues: result.error.issues, location: "query" });
}
