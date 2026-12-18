import type { IApiError } from "@fundusstack/api-client";
import { err, type IResult, ok } from "@fundusstack/core";
import { platformError } from "../errors/platformError.ts";

/**
 * The origin of the platform's internal address, which must be an `https`
 * URL: there the platform lets in only peers of the internal authority.
 */
export function internalOrigin(internalUrl: string): IResult<string, IApiError> {
  const url = URL.canParse(internalUrl) ? new URL(internalUrl) : undefined;
  if (url?.protocol !== "https:") {
    return err(platformError("bad_request", `The internal address ${internalUrl} is not an https URL.`));
  }
  return ok(url.origin);
}
