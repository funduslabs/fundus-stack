import { err, type IResult, ok } from "@fundusstack/core";
import type { H3Event } from "h3";
import type { IPlatformCaller } from "../interfaces/IPlatformCaller.ts";
import type { IRequestError } from "../interfaces/IRequestError.ts";
import { PLATFORM_CALLER_KEY } from "../constants/PLATFORM_CALLER_KEY.ts";

/**
 * The caller of a product request, from its verified platform JWT.
 *
 * @param event - The event of the request.
 * @returns The caller, or an `internal` error when `authenticateProductRequest`
 *   did not run before, which is a mistake in the middleware setup.
 */
export function readPlatformCaller(event: H3Event): IResult<IPlatformCaller, IRequestError> {
  const caller = event.context[PLATFORM_CALLER_KEY] as IPlatformCaller | undefined;
  if (caller !== undefined) return ok(caller);
  return err({ code: "internal", detail: "authenticateProductRequest did not run for this request." });
}
