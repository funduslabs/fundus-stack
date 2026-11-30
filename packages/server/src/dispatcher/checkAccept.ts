import { FundusError } from "@fundusstack/core";
import type { ServerRequestContext } from "../interfaces/ServerRequestContext.ts";
import { acceptsMediaType } from "../jsonApi/acceptsMediaType.ts";

/**
 * Throws `406` `not_acceptable` when the `Accept` header rules out the media
 * type of the operation's successful response.
 */
export function checkAccept(context: ServerRequestContext): void {
  const success = Object.entries(context.operation?.responses ?? {}).find(
    ([status, response]) => status.startsWith("2") && response.contentType,
  );
  const mediaType = success?.[1].contentType;
  if (mediaType === undefined) return;
  if (acceptsMediaType({ accept: context.request.headers.get("accept"), mediaType })) return;
  throw new FundusError("not_acceptable", `The response is ${mediaType}, which Accept does not allow.`, {
    status: 406,
    details: { source: { header: "Accept" } },
  });
}
