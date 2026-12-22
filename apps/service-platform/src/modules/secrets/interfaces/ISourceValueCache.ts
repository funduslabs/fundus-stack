import type { ICachedSourceValue } from "./ICachedSourceValue.ts";

/** The values read from sources, in memory. */
export interface ISourceValueCache {
  /** Finds a value that is not older than the platform keeps one. */
  readonly find: (key: string) => ICachedSourceValue | undefined;
  /** Keeps a value that was just read. */
  readonly store: (key: string, value: string) => void;
  /** Forgets a value. */
  readonly remove: (key: string) => void;
}
