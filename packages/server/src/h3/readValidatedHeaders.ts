import { FundusError } from "@fundusstack/core";
import type { H3Event } from "h3";
import { z } from "zod";
import { createValidationError } from "../jsonApi/createValidationError.ts";

/**
 * Reads the documented request headers of a file route; the schema's keys
 * are lower-case header names. A required `If-Match` that is missing is a
 * `428` `precondition_required`; other mismatches are a `400` with
 * `source.header`.
 */
export function readValidatedHeaders<TOutput>(event: H3Event, schema: z.ZodType<TOutput>): TOutput {
  const values = Object.fromEntries(event.req.headers);
  if (requiresIfMatch(schema) && values["if-match"] === undefined) {
    throw new FundusError(
      "precondition_required",
      "This operation requires If-Match with the current ETag.",
      {
        status: 428,
        details: { source: { header: "If-Match" } },
      },
    );
  }
  const result = schema.safeParse(values);
  if (result.success) return result.data;
  throw createValidationError({ issues: result.error.issues, location: "header" });
}

/** Whether the header schema makes `if-match` mandatory. */
function requiresIfMatch(schema: z.ZodType): boolean {
  if (!(schema instanceof z.ZodObject)) return false;
  const ifMatch: z.ZodType | undefined = schema.shape["if-match"];
  return ifMatch !== undefined && !ifMatch.safeParse(undefined).success;
}
