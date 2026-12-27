import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import { readRequestFields, type IRequestError } from "@fundusstack/server-sdk/http";
import type { H3Event } from "nitro";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";
import { readPlatformRequestState } from "./readPlatformRequestState.ts";

/**
 * The request context of a request of a file route, which handlers,
 * services and repositories take as their first argument: the request fields of `@fundusstack/server-sdk/http` (trace
 * context, logger, client address) and what the route middleware added
 * (tenant, principal).
 *
 * @param event - The request event of the route.
 * @returns The request context, or the error of reading the request fields.
 */
export function readRequestContext(event: H3Event): IResult<IRequestContext, IRequestError> {
  const { tenant, principal } = readPlatformRequestState(event);
  const fields = readRequestFields(event);
  if (!fields.isOk) return fields;
  return ok({
    ...fields.value,
    ...(tenant === undefined ? {} : { tenant }),
    ...(principal === undefined ? {} : { principal }),
  });
}
