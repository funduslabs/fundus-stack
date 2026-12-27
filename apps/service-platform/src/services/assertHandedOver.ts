import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";

/**
 * Refuses (`409` `conflict`) a request in a demo that was not handed over
 * yet when the request was authenticated, for what would let whoever fills the
 * demo act in it or hear of it after the hand-over: an identity provider
 * vouches for anyone, a customer module runs in the browser of the owner, a
 * customer service and a webhook subscription get its data, and a secret
 * source is asked by the platform. The tenant of the request is the one read
 * when it was authenticated, so a request that is still running during the
 * hand-over is refused as well. Every other tenant always passes.
 *
 * @param context - The request context with the tenant.
 * @returns Nothing, or the `409`.
 */
export function assertHandedOver(context: IRequestContext): IResult<void, IRequestError> {
  const { tenant } = context;
  if (tenant === undefined || tenant.phase === "handed_over") return ok(undefined);
  return err({ code: "conflict", detail: "This is not possible before the demo is handed over." });
}
