/**
 * Columns of a local module to set; absent ones stay.
 */
export interface LocalModuleChanges {
  /** Address. */
  readonly url?: string;
  /** Whether it is switched on. */
  readonly enabled?: boolean;
}
