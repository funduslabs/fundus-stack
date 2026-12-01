import { FundusError } from "@fundusstack/core";
import { z } from "zod";
import type { ServerRequestContext } from "../interfaces/ServerRequestContext.ts";
import { createValidationError } from "../jsonApi/createValidationError.ts";

/**
 * Validates the documented request headers. A required `If-Match` that is
 * missing is a `428` `precondition_required`; other mismatches are a `400`.
 */
export function readHeaderParameters(context: ServerRequestContext): unknown {
  const schema = context.operation?.headerParameters;
  if (schema === undefined) return undefined;
  const headers = Object.fromEntries(context.request.headers);
  if (requiresIfMatch(schema) && headers["if-match"] === undefined) {
    throw new FundusError(
      "precondition_required",
      "This operation requires If-Match with the current ETag.",
      {
        status: 428,
        details: { source: { header: "If-Match" } },
      },
    );
  }
  const result = schema.safeParse(headers);
  if (result.success) return result.data;
  throw createValidationError({ issues: result.error.issues, location: "header" });
}

/** Whether the header schema makes `if-match` mandatory. */
function requiresIfMatch(schema: z.ZodType): boolean {
  if (!(schema instanceof z.ZodObject)) return false;
  const ifMatch: z.ZodType | undefined = schema.shape["if-match"];
  return ifMatch !== undefined && !ifMatch.safeParse(undefined).success;
}
