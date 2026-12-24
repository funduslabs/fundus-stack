import type { IRequestError } from "@fundusstack/server";
import type { H3Event } from "nitro/h3";
import { fallbackPathOf } from "../../../accessLog/fallbackPathOf.ts";
import { recordAccessTarget } from "../../../accessLog/recordAccessTarget.ts";

/**
 * The `404` for everything the address of a service does not serve, the same
 * as for an unknown path, recorded for the access log.
 *
 * @param event - The request.
 * @param slug - The slug of the service when the path is below its API; it is then logged.
 * @returns The error `not_found`.
 */
export function refuseAtServiceAddress(event: H3Event, slug?: string): IRequestError {
  const { pathname } = event.url;
  recordAccessTarget(event, { fallback: fallbackPathOf(pathname, slug) });
  return { code: "not_found", detail: `No operation has the path ${pathname}.` };
}
