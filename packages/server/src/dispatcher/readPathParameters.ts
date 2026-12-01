import { FundusError } from "@fundusstack/core";
import type { ServerRequestContext } from "../interfaces/ServerRequestContext.ts";

/**
 * Validates the path parameters of the matched route. A parameter that does
 * not match its schema (e.g. a malformed id) names nothing that exists, so it
 * is a `404` `not_found`, like a missing resource.
 */
export function readPathParameters(context: ServerRequestContext): unknown {
  const schema = context.operation?.pathParameters;
  if (schema === undefined) return undefined;
  const raw = context.routeMatch.kind === "matched" ? context.routeMatch.pathParameters : {};
  const result = schema.safeParse(raw);
  if (result.success) return result.data;
  throw new FundusError("not_found", "The resource does not exist.", { status: 404 });
}
