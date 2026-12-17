import type { User } from "../../../interfaces/User.ts";

/**
 * Attributes of a user a change sets: those an admin can change, and the
 * `theme` only the user sets; absent members stay.
 */
export type UserChanges = Partial<
  Pick<User, "displayName" | "locale" | "theme" | "status" | "breakGlass" | "externalId" | "managedBy">
>;
