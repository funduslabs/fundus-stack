import type { IUser } from "@fundusstack/platform-sdk";

/** The attributes of a user as the API answers them. */
export type IUserAttributes = Omit<IUser, "id">;
