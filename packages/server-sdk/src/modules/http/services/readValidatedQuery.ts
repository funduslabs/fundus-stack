import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { getQuery, type H3Event } from "h3";
import type { z } from "zod";
import { createValidationError } from "../errors/createValidationError.ts";
import type { IRequestError } from "../interfaces/IRequestError.ts";
import { checkDeclaredParameters } from "./checkDeclaredParameters.ts";
import { lastValueOfRepeated } from "./lastValueOfRepeated.ts";
import type { IReadValidatedQueryArgs } from "../interfaces/IReadValidatedQueryArgs.ts";

/**
 * Reads the query parameters of a file route. A repeated parameter counts
 * with its last value unless the schema declares an array.
 *
 * @param event - The event of the request.
 * @param input - The schema, and whether undeclared parameters are ignored.
 * @returns The parsed parameters, or `invalid_request` (`400`) with
 *   `source.parameter` for a parameter the schema does not declare (unless
 *   `unknownParameters` is `ignore`) and with one error per issue for a
 *   value that does not match.
 */
export async function readValidatedQuery<TOutput>(
  event: H3Event,
  input: IReadValidatedQueryArgs<z.ZodType<TOutput>>,
): Promise<IResult<TOutput, IRequestError>> {
  const query = getQuery(event);
  if (input.unknownParameters !== "ignore") {
    const declared = checkDeclaredParameters({ query, schema: input.schema });
    if (!declared.isOk) return declared;
  }
  const result = await input.schema.safeParseAsync(lastValueOfRepeated({ query, schema: input.schema }));
  if (result.success) return ok(result.data);
  return err(createValidationError({ issues: result.error.issues, location: "query" }));
}
