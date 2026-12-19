import type { IUser } from "../../../interfaces/IUser.ts";

/**
 * Whether a user may sign in with single sign-on: active, not deleted and
 * not a break-glass user, who signs in only with an email code and an
 * authenticator app.
 *
 * @param user - The user, or `undefined` when there is none.
 * @returns `true` when a session may be created for the user.
 */
export function canSignInWithSso(user: IUser | undefined): user is IUser {
  return user !== undefined && user.status === "active" && user.deletedAt === null && !user.isBreakGlass;
}
