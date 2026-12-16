import { err, type IResult, ok } from "@fundusstack/core";
import { acceptsMediaType } from "../jsonApi/acceptsMediaType.ts";
import type { RequestError } from "../jsonApi/interfaces/RequestError.ts";
import type { AcceptCheckInput } from "./interfaces/AcceptCheckInput.ts";

/**
 * Fails with `406` `not_acceptable` when the `Accept` header rules out the media
 * type of the operation's successful response. Operations whose successful
 * responses have no body accept every `Accept` header.
 */
export function checkAcceptable(input: AcceptCheckInput): IResult<void, RequestError> {
  const success = Object.entries(input.responses).find(
    ([status, response]) => status.startsWith("2") && response.contentType,
  );
  const mediaType = success?.[1].contentType;
  if (mediaType === undefined || acceptsMediaType({ accept: input.accept, mediaType })) return ok(undefined);
  return err({
    code: "not_acceptable",
    detail: `The response is ${mediaType}, which Accept does not allow.`,
    source: { header: "Accept" },
  });
}
