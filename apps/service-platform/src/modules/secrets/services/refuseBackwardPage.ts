import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";

/**
 * Refuses `page[before]` where a source answers: its contract pages forward only.
 *
 * @param query - The validated query.
 * @returns Nothing, or `400` `invalid_request`.
 */
export function refuseBackwardPage(query: {
  readonly "page[before]"?: string | undefined;
}): IResult<void, IRequestError> {
  if (query["page[before]"] === undefined) return ok(undefined);
  return err({
    code: "invalid_request",
    detail: "A secret source pages forward only.",
    source: { parameter: "page[before]" },
  });
}
