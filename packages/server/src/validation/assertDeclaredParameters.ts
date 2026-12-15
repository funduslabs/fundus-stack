import { FundusError } from "@fundusstack/core";
import { z } from "zod";
import type { DeclaredParametersInput } from "./interfaces/DeclaredParametersInput.ts";

/**
 * Throws `400` `invalid_request` with `source.parameter` for the first query
 * parameter the schema does not declare, because a zod object would
 * silently drop it.
 */
export function assertDeclaredParameters(input: DeclaredParametersInput): void {
  const declared = input.schema instanceof z.ZodObject ? Object.keys(input.schema.shape) : [];
  const unknownParameter = Object.keys(input.query).find((name) => !declared.includes(name));
  if (unknownParameter === undefined) return;
  throw new FundusError("invalid_request", `The query parameter ${unknownParameter} is not supported.`, {
    status: 400,
    details: { source: { parameter: unknownParameter } },
  });
}
