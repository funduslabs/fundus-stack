import { err, type IIdentifiedActor, type IError, type IResult, ok } from "@fundusstack/core";
import { isPseudonym } from "./isPseudonym.ts";

/**
 * The actor of a pseudonymised event: `{ type: "user", id }`,
 * without `displayName` (ADR 0013 §4). Anything but a pseudonym throws, so a
 * user id can never be marked by mistake.
 */
export function pseudonymousActor(pseudonym: string): IResult<IIdentifiedActor, IError<"bad_request">> {
  if (!isPseudonym(pseudonym)) {
    return err({ code: "bad_request", detail: "A pseudonymous actor needs a pseudonym (psn_…) as id." });
  }
  return ok({ type: "user", id: pseudonym });
}
