/**
 * Columns of a local module to set; absent ones stay.
 */
export interface ILocalModuleChanges {
  /** Address. */
  readonly url?: string;
  /** Whether it is switched on. */
  readonly isEnabled?: boolean;
}
