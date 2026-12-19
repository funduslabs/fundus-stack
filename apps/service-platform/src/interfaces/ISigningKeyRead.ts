import type { ISigningKeyRow } from "./ISigningKeyRow.ts";

/** The signing keys one replica read, with when. */
export interface ISigningKeyRead {
  /** The rows, oldest first. */
  readonly rows: readonly ISigningKeyRow[];
  /** When they were read, in milliseconds since the epoch. */
  readonly loadedAt: number;
}
