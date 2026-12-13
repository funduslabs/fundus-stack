/** The results of `isEnabled` of a module and of its plugins. */
export interface IEnabledFlags {
  /** Whether the module is active. */
  readonly isEnabled: boolean;
  /** Whether each plugin is active, in the order of the configuration. */
  readonly plugins: readonly boolean[];
}
