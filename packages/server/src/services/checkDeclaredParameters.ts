import { err, type IResult, ok } from "@fundusstack/core";
import { z } from "zod";
import type { IRequestError } from "../interfaces/IRequestError.ts";
import type { ICheckDeclaredParametersArgs } from "../interfaces/ICheckDeclaredParametersArgs.ts";

/**
 * Fails with `400` `invalid_request` with `source.parameter` for the first query
 * parameter the schema does not declare, because a zod object would
 * silently drop it.
 */
export function checkDeclaredParameters(input: ICheckDeclaredParametersArgs): IResult<void, IRequestError> {
  const declared = input.schema instanceof z.ZodObject ? Object.keys(input.schema.shape) : [];
  const unknownParameter = Object.keys(input.query).find((name) => !declared.includes(name));
  if (unknownParameter === undefined) return ok(undefined);
  return err({
    code: "invalid_request",
    detail: `The query parameter ${unknownParameter} is not supported.`,
    source: { parameter: unknownParameter },
  });
}
