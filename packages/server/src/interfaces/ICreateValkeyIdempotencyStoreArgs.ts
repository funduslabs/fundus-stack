import type { IIdempotencyValkey } from "./IIdempotencyValkey.ts";

/**
 * What `createValkeyIdempotencyStore` needs.
 */
export interface ICreateValkeyIdempotencyStoreArgs {
  /** The Valkey client, shared with the other replicas of the service. */
  readonly valkey: IIdempotencyValkey;
  /**
   * The service whose records these are: its slug (lower-case words
   * joined by `-`), the same for all its replicas and different from every
   * other service on the same Valkey, so that services never see each
   * other's records.
   */
  readonly service: string;
}
