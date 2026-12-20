import type { ISignInRealm } from "../../../interfaces/ISignInRealm.ts";
import type { IUser } from "../../../interfaces/IUser.ts";

/**
 * Whether an active user may sign in with an email code in the realm: always,
 * unless the organization enforces single sign-on
 * (`settings.security.isSsoEnforced`); then only break-glass users may, so
 * the organization can still sign in when its identity providers fail.
 * Operators always may.
 *
 * @param realm - The realm of the sign-in.
 * @param user - The user of the address.
 * @returns Whether an email code may sign the user in.
 */
export function mayUseEmailCode(realm: ISignInRealm, user: IUser): boolean {
  if (realm.kind === "operator") return true;
  return !realm.tenant.settings.security.isSsoEnforced || user.isBreakGlass;
}
