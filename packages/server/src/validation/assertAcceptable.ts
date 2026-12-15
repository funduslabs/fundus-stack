import { FundusError } from "@fundusstack/core";
import { acceptsMediaType } from "../jsonApi/acceptsMediaType.ts";
import type { AcceptCheckInput } from "./interfaces/AcceptCheckInput.ts";

/**
 * Throws `406` `not_acceptable` when the `Accept` header rules out the media
 * type of the operation's successful response. Operations whose successful
 * responses have no body accept every `Accept` header.
 */
export function assertAcceptable(input: AcceptCheckInput): void {
  const success = Object.entries(input.responses).find(
    ([status, response]) => status.startsWith("2") && response.contentType,
  );
  const mediaType = success?.[1].contentType;
  if (mediaType === undefined) return;
  if (acceptsMediaType({ accept: input.accept, mediaType })) return;
  throw new FundusError("not_acceptable", `The response is ${mediaType}, which Accept does not allow.`, {
    status: 406,
    details: { source: { header: "Accept" } },
  });
}
