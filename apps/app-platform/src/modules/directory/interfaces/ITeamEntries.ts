import type { ITeamEntry } from "./ITeamEntry.ts";

/** What the panel of a tag lists, and the state of the reads; also the props of `TeamEntries`. */
export interface ITeamEntries {
  /** The entries by name, as far as they are read. */
  readonly entries: readonly ITeamEntry[];
  /** How many more there are that are not listed. */
  readonly more: number;
  /** Whether something is still being read. */
  readonly isLoading: boolean;
  /** Why it could not be read, else `null`. */
  readonly error: Error | null;
  /** Reads again what failed. */
  readonly onRetry: () => void;
}
