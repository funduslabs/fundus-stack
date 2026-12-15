/**
 * Names one local module of one user.
 */
export interface LocalModuleIdInput {
  /** The user the module belongs to. */
  readonly userId: string;
  /** Id of the local module. */
  readonly localModuleId: string;
}
