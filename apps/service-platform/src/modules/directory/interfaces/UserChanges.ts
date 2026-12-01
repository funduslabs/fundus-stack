import type { User } from "./User.ts";

/**
 * Attributes of a user an admin can change; absent members stay.
 */
export type UserChanges = Partial<
  Pick<User, "displayName" | "locale" | "status" | "breakGlass" | "externalId" | "managedBy">
>;
