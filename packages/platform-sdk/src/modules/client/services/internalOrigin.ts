import type { IApiError } from "../../api/interfaces/IApiError.ts";
import { err } from "../../core/services/err.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import { platformError } from "../errors/platformError.ts";

/**
 * The origin of the platform's internal address, which must be an `https`
 * URL: there the platform lets in only peers of the internal authority.
 *
 * @param internalUrl - The URL of the platform's internal address.
 * @returns The origin of the URL, or `bad_request` when it is not an `https` URL.
 */
export function internalOrigin(internalUrl: string): IResult<string, IApiError> {
  const url = URL.canParse(internalUrl) ? new URL(internalUrl) : undefined;
  if (url?.protocol !== "https:") {
    return err(platformError("bad_request", `The internal address ${internalUrl} is not an https URL.`));
  }
  return ok(url.origin);
}
