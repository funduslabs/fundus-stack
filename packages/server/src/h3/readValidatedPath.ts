import { err, type IResult, ok } from "@fundusstack/core";
import { getRouterParams, type H3Event } from "h3";
import type { z } from "zod";
import type { RequestError } from "../jsonApi/interfaces/RequestError.ts";
import { resourceNotFoundError } from "../validation/resourceNotFoundError.ts";

/**
 * Reads the path parameters of a file route (`[id]`), URL-decoded.
 *
 * @param event - The event of the request.
 * @param schema - The schema of the parameters.
 * @returns The parsed parameters, or `not_found` (`404`) for a parameter
 *   that does not match its schema (a malformed id): it names nothing that
 *   exists, like a missing resource.
 */
export async function readValidatedPath<TOutput>(
  event: H3Event,
  schema: z.ZodType<TOutput>,
): Promise<IResult<TOutput, RequestError>> {
  const result = await schema.safeParseAsync(getRouterParams(event, { decode: true }));
  return result.success ? ok(result.data) : err(resourceNotFoundError());
}
