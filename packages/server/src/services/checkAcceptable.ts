import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { acceptsMediaType } from "./acceptsMediaType.ts";
import type { IRequestError } from "../interfaces/IRequestError.ts";
import type { ICheckAcceptableArgs } from "../interfaces/ICheckAcceptableArgs.ts";

/**
 * Fails with `406` `not_acceptable` when the `Accept` header rules out the media
 * type of the operation's successful response. Operations whose successful
 * responses have no body accept every `Accept` header.
 *
 * @param input - The `Accept` header of the request and the documented responses of the operation.
 * @returns Nothing when the response is acceptable, or `not_acceptable` (`406`).
 */
export function checkAcceptable(input: ICheckAcceptableArgs): IResult<void, IRequestError> {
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
