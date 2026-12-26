import type { IApiError } from "../../api/interfaces/IApiError.ts";
import { err } from "../../core/services/err.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import { platformError } from "../errors/platformError.ts";

/**
 * The origin a module's requests go to: the origin of `platformUrl`, which
 * in a browser must be the origin of the page itself, so the session's
 * `fetch` is never handed a request for another site.
 *
 * @param platformUrl - The URL of the platform, absolute or relative to the page.
 * @returns The origin, or `forbidden` when it differs from the origin of the page.
 */
export function moduleOrigin(platformUrl: string): IResult<string, IApiError> {
  const origin = new URL(platformUrl, globalThis.location?.href).origin;
  const page = globalThis.location?.origin;
  if (page !== undefined && origin !== page) {
    return err(platformError("forbidden", `A module on ${page} reaches only its own origin, not ${origin}.`));
  }
  return ok(origin);
}
