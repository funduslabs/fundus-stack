/**
 * One erased subject: its blind index under the key version current at
 * erasure. Holds neither the user id nor the pseudonym.
 */
export interface IErasureJournalEntry {
  /** The tenant. */
  readonly tenantId: string;
  /** The key version `lookup` was computed with. */
  readonly keyVersion: number;
  /** HMAC-SHA-256 of the user id under that version's lookup key, base64url. */
  readonly lookup: string;
  /** When the subject was erased, ISO 8601 UTC. */
  readonly erasedAt: string;
}
