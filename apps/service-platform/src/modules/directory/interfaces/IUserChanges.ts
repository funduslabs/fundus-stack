import type { IUser } from "../../../interfaces/IUser.ts";

/**
 * Attributes of a user a change sets: those an admin can change, and the
 * `theme` only the user sets; absent members stay.
 */
export type IUserChanges = Partial<
  Pick<IUser, "displayName" | "locale" | "theme" | "status" | "isBreakGlass" | "externalId" | "managedBy">
>;
