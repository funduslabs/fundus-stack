import type { H3Event } from "h3";
import type { PlatformCaller } from "../interfaces/PlatformCaller.ts";
import { platformCallerKey } from "./platformCallerKey.ts";

/**
 * The caller of a product request, from its verified platform JWT; throws
 * when `createProductAuthenticationMiddleware` did not run before, which is
 * a mistake in the middleware setup.
 */
export function readPlatformCaller(event: H3Event): PlatformCaller {
  const caller = event.context[platformCallerKey] as PlatformCaller | undefined;
  if (caller === undefined)
    throw new Error("The product authentication middleware did not run for this request.");
  return caller;
}
