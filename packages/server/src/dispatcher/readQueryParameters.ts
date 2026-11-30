import { FundusError } from "@fundusstack/core";
import { z } from "zod";
import type { ServerRequestContext } from "../interfaces/ServerRequestContext.ts";
import { createValidationError } from "../jsonApi/createValidationError.ts";

/**
 * Validates the query string against the operation's query schema. A
 * parameter the document does not list is a `400` (JSON:API), because the
 * generated schemas would silently drop it; the OAuth and OpenID Connect
 * endpoints ignore it instead (RFC 6749 §3.1).
 */
export function readQueryParameters(context: ServerRequestContext): unknown {
  const query = Object.fromEntries(context.url.searchParams);
  const schema = context.operation?.queryParameters;
  const declared = schema instanceof z.ZodObject ? Object.keys(schema.shape) : [];
  const ignoresUnknown = context.operation?.tags.some((tag) => tag === "oauth" || tag === "oidc") === true;
  const unknownParameter = ignoresUnknown
    ? undefined
    : Object.keys(query).find((name) => !declared.includes(name));
  if (unknownParameter !== undefined) {
    throw new FundusError("invalid_request", `The query parameter ${unknownParameter} is not supported.`, {
      status: 400,
      details: { source: { parameter: unknownParameter } },
    });
  }
  if (schema === undefined) return undefined;
  const result = schema.safeParse(query);
  if (result.success) return result.data;
  throw createValidationError({ issues: result.error.issues, location: "query" });
}
