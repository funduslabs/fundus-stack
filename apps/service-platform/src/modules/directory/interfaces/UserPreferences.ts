import type { User } from "../../../interfaces/User.ts";

/**
 * The preferences a user sets on their own account; an absent or
 * `undefined` member stays.
 */
export interface UserPreferences {
  /** The language. */
  readonly locale?: NonNullable<User["locale"]> | undefined;
  /** The console theme. */
  readonly theme?: NonNullable<User["theme"]> | undefined;
}
