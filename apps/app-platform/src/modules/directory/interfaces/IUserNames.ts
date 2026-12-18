import type { IUser } from "@fundusstack/platform-sdk";

/** The users of the organization, to pick and to name owners. */
export interface IUserNames {
  /** Every user the viewer may see. */
  readonly users: readonly IUser[];
  /** The name of a user by id, or the id for a user not listed. */
  readonly nameOf: (id: string) => string;
}
