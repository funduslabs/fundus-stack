import { err, type IIdentifiedActor, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { isPseudonym } from "./isPseudonym.ts";

/**
 * The actor of a pseudonymised event: `{ type: "user", id }`,
 * without `displayName`. Anything but a pseudonym throws, so a
 * user id can never be marked by mistake.
 *
 * @param pseudonym - The pseudonym that identifies the actor.
 * @returns The actor, or `bad_request` when the value is not a pseudonym.
 */
export function pseudonymousActor(pseudonym: string): IResult<IIdentifiedActor, IError<"bad_request">> {
  if (!isPseudonym(pseudonym)) {
    return err({ code: "bad_request", detail: "A pseudonymous actor needs a pseudonym (psn_…) as id." });
  }
  return ok({ type: "user", id: pseudonym });
}
