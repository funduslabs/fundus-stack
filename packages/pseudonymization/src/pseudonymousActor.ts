import { type IdentifiedActor, FundusError } from "@fundusstack/core";
import { isPseudonym } from "./isPseudonym.ts";

/**
 * The actor of a pseudonymised event: `{ type: "user", id }`,
 * without `displayName` (ADR 0013 §4). Anything but a pseudonym throws, so a
 * user id can never be marked by mistake.
 */
export function pseudonymousActor(pseudonym: string): IdentifiedActor {
  if (!isPseudonym(pseudonym)) {
    throw new FundusError("bad_request", "A pseudonymous actor needs a pseudonym (psn_…) as id.");
  }
  return { type: "user", id: pseudonym };
}
