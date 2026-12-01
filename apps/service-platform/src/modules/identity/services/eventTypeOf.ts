import type { SignInRealm } from "../interfaces/SignInRealm.ts";

/**
 * The event type of a sign-in or session change in a realm: operators emit
 * the same types with the prefix `operator_` (ADR G-0012 §9.2).
 */
export function eventTypeOf(realm: SignInRealm, type: string): string {
  return realm.kind === "operator" ? `operator_${type}` : type;
}
