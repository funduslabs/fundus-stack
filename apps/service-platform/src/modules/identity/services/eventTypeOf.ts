import type { ISignInRealm } from "../../../interfaces/ISignInRealm.ts";

/**
 * The event type of a sign-in or session change in a realm: the type is
 * `platform.<type>`, for operators `platform.operator_<type>`.
 *
 * @param realm - The realm of the change; operators get their own event types.
 * @param type - The type without prefix, e.g. `session.created`.
 * @returns The full event type.
 */
export function eventTypeOf(realm: ISignInRealm, type: string): `platform.${string}` {
  return realm.kind === "operator" ? `platform.operator_${type}` : `platform.${type}`;
}
