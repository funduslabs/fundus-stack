/** What saves the changed settings of a customer module (`useModuleSaves`). */
export interface IModuleSaves {
  /** Whether the platform has not answered yet. */
  readonly isPending: boolean;
  /** Saves changes without a new URL; `false` if the platform refused them. */
  readonly saveDetails: () => Promise<boolean>;
  /** Saves a new URL: switched off, and on again once its checks passed in this browser. */
  readonly saveUrl: () => void;
}
