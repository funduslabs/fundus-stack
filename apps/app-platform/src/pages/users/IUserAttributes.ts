import type { User } from "@fundusstack/platform-sdk";

/** The attributes of a user as the API answers them. */
export type IUserAttributes = Omit<User, "id">;
