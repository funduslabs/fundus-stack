/** The permissions a team confers, and the state of the reads. */
export interface ITeamPermissions {
  /** The ids, each once; empty until everything is read. */
  readonly permissionIds: readonly string[];
  /** Whether something is still being read. */
  readonly isLoading: boolean;
  /** Why it could not be read, else `null`. */
  readonly error: Error | null;
  /** Reads again what failed. */
  readonly onRetry: () => void;
}
