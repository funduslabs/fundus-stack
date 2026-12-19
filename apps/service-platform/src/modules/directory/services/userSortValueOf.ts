import type { IUser } from "../../../interfaces/IUser.ts";
import type { IUserSortField } from "../interfaces/IUserSortField.ts";

/**
 * The cursor value of a user for a sort field; `-infinity` for a user who
 * never signed in.
 *
 * @param user - The last user of a page.
 * @param field - The sort field the cursor continues.
 * @returns The value of that field as text; the id for an unknown field.
 */
export function userSortValueOf(user: IUser, field: string): string {
  const values: Readonly<Record<string, string>> = {
    displayName: user.displayName,
    email: user.email,
    createdAt: user.createdAt.toISOString(),
    lastSignInAt: user.lastSignInAt?.toISOString() ?? "-infinity",
    id: user.id,
  } satisfies Record<IUserSortField, string>;
  return values[field] ?? user.id;
}
