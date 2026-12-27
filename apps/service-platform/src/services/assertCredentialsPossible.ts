import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";

/**
 * Refuses (`409` `conflict`) a new credential in a demo whose filling has
 * ended: `closing` ended every credential, and none may follow before the
 * hand-over. A request from before `closing` is refused by its transaction
 * (`phaseChangeOf`).
 *
 * @param context - The request context with the tenant.
 * @returns Nothing, or the `409`.
 */
export function assertCredentialsPossible(context: IRequestContext): IResult<void, IRequestError> {
  if (context.tenant?.phase !== "closing") return ok(undefined);
  return err({ code: "conflict", detail: "The filling of the demo has ended; it gets no new credential." });
}
