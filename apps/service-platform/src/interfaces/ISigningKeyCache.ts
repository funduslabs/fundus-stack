import type { CryptoKey } from "jose";
import type { ISigningKeyRow } from "./ISigningKeyRow.ts";

/**
 * The keys one replica read last, kept for a moment so that not every
 * JWT reads the table.
 */
export interface ISigningKeyCache {
  /** The rows, oldest first; absent before the first read. */
  rows?: readonly ISigningKeyRow[];
  /** When they were read, in milliseconds since the epoch. */
  loadedAt: number;
  /** Private keys already decrypted and imported, by key id. */
  readonly privateKeys: Map<string, CryptoKey>;
}
