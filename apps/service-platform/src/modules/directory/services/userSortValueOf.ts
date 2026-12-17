import type { User } from "../../../interfaces/User.ts";
import type { UserSortField } from "../interfaces/UserSortField.ts";

/**
 * The cursor value of a user for a sort field; `-infinity` for a user who
 * never signed in.
 */
export function userSortValueOf(user: User, field: string): string {
  const values: Readonly<Record<UserSortField, string>> = {
    displayName: user.displayName,
    email: user.email,
    createdAt: user.createdAt.toISOString(),
    lastSignInAt: user.lastSignInAt?.toISOString() ?? "-infinity",
    id: user.id,
  };
  return values[field as UserSortField];
}
