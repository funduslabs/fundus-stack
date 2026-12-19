import type { CryptoKey } from "jose";
import type { ISigningKeyRead } from "./ISigningKeyRead.ts";

/**
 * The keys one replica read last, kept for a moment so that not every
 * JWT reads the table.
 */
export interface ISigningKeyCache {
  /** The keys read last; absent before the first read. */
  readonly read: () => ISigningKeyRead | undefined;
  /** Keeps the keys just read. */
  readonly write: (read: ISigningKeyRead) => void;
  /** Private keys already decrypted and imported, by key id. */
  readonly privateKeys: Map<string, CryptoKey>;
}
