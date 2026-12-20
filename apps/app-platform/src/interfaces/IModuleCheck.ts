import type { IPluginProblem } from "@fundusstack/module-sdk/host";

/**
 * The result of the host's checks of a customer module before it is switched
 * on: `passed` when it may be switched on, `defective` when it failed a check
 * and `unavailable` when it could not be loaded. Kept in the browser only.
 */
export interface IModuleCheck {
  /** What the checks found. */
  readonly status: "passed" | "defective" | "unavailable";
  /** Why it is defective or unavailable, in English. */
  readonly reason?: string;
  /** The plugins of the module that would be ignored or lose a conflict, with the modules on the page. */
  readonly problems: readonly IPluginProblem[];
}
