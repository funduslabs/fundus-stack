import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { H3Event } from "h3";
import { z } from "zod";
import { createValidationError } from "../errors/createValidationError.ts";
import type { IRequestError } from "../interfaces/IRequestError.ts";

/**
 * Reads the documented request headers of a file route; the schema's keys
 * are lower-case header names.
 *
 * @param event - The event of the request.
 * @param schema - The schema of the headers.
 * @returns The parsed headers, or `precondition_required` (`428`) for a
 *   required `If-Match` that is missing, `invalid_request` (`400`) with
 *   `source.header` for other mismatches.
 */
export function readValidatedHeaders<TOutput>(
  event: H3Event,
  schema: z.ZodType<TOutput>,
): IResult<TOutput, IRequestError> {
  const values = Object.fromEntries(event.req.headers);
  if (requiresIfMatch(schema) && values["if-match"] === undefined) {
    return err({
      code: "precondition_required",
      detail: "This operation requires If-Match with the current ETag.",
      source: { header: "If-Match" },
    });
  }
  const result = schema.safeParse(values);
  if (result.success) return ok(result.data);
  return err(createValidationError({ issues: result.error.issues, location: "header" }));
}

/** Whether the header schema makes `if-match` mandatory. */
function requiresIfMatch(schema: z.ZodType): boolean {
  if (!(schema instanceof z.ZodObject)) return false;
  const ifMatch: z.ZodType | undefined = schema.shape["if-match"];
  return ifMatch !== undefined && !ifMatch.safeParse(undefined).success;
}
