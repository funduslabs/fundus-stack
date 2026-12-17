import type { SignInRealm } from "../../../interfaces/SignInRealm.ts";

/**
 * The event type of a sign-in or session change in a realm: the type is
 * `platform.<type>`, for operators `platform.operator_<type>` (ADR G-0012 §9.2).
 */
export function eventTypeOf(realm: SignInRealm, type: string): `platform.${string}` {
  return realm.kind === "operator" ? `platform.operator_${type}` : `platform.${type}`;
}
