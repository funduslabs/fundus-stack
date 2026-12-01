import { getValidatedRouterParams, type H3Event } from "h3";
import type { z } from "zod";
import { resourceNotFoundError } from "../validation/resourceNotFoundError.ts";

/**
 * Reads the path parameters of a file route (`[id]`), URL-decoded, with
 * h3's `getValidatedRouterParams`. A parameter that does not match its
 * schema (a malformed id) names nothing that exists, so it is a `404`
 * `not_found`, like a missing resource.
 */
export function readValidatedPath<TOutput>(event: H3Event, schema: z.ZodType<TOutput>): Promise<TOutput> {
  return getValidatedRouterParams(event, schema, { decode: true, onError: () => resourceNotFoundError() });
}
