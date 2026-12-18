import { err, type IResult, ok } from "@fundusstack/core";
import type { H3Event } from "h3";
import type { PlatformCaller } from "../interfaces/PlatformCaller.ts";
import type { RequestError } from "../interfaces/RequestError.ts";
import { platformCallerKey } from "../constants/platformCallerKey.ts";

/**
 * The caller of a product request, from its verified platform JWT.
 *
 * @param event - The event of the request.
 * @returns The caller, or an `internal` error when `authenticateProductRequest`
 *   did not run before, which is a mistake in the middleware setup.
 */
export function readPlatformCaller(event: H3Event): IResult<PlatformCaller, RequestError> {
  const caller = event.context[platformCallerKey] as PlatformCaller | undefined;
  if (caller !== undefined) return ok(caller);
  return err({ code: "internal", detail: "authenticateProductRequest did not run for this request." });
}
