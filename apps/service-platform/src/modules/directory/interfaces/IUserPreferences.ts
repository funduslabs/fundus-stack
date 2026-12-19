import type { IUser } from "../../../interfaces/IUser.ts";

/**
 * The preferences a user sets on their own account; an absent or
 * `undefined` member stays.
 */
export interface IUserPreferences {
  /** The language. */
  readonly locale?: NonNullable<IUser["locale"]> | undefined;
  /** The console theme. */
  readonly theme?: NonNullable<IUser["theme"]> | undefined;
}
