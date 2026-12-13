import type { IIsEnabledContext } from "./IIsEnabledContext.ts";

/**
 * Whether a module or a plugin is active for the current user. It is
 * synchronous, runs again when the user's permissions change, and only hides
 * the user interface: every service still checks every permission. An
 * exception makes the module defective.
 */
export interface IIsEnabled {
  (context: IIsEnabledContext): boolean;
}
