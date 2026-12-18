import { type IResult, ok } from "@fundusstack/core";
import { readRequestFields, type IRequestError } from "@fundusstack/server";
import type { H3Event } from "nitro";
import type { RequestContext } from "../interfaces/RequestContext.ts";
import { readPlatformRequestState } from "./readPlatformRequestState.ts";

/**
 * The request context of a request of a file route, which handlers,
 * services and repositories take as their first argument: the request fields of `@fundusstack/server` (request id, trace
 * context, logger, client address) and what the route middleware added
 * (tenant, principal).
 */
export function readRequestContext(event: H3Event): IResult<RequestContext, IRequestError> {
  const { tenant, principal } = readPlatformRequestState(event);
  const fields = readRequestFields(event);
  if (!fields.isOk) return fields;
  return ok({
    ...fields.value,
    ...(tenant === undefined ? {} : { tenant }),
    ...(principal === undefined ? {} : { principal }),
  });
}
