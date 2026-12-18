/**
 * The Valkey (or Redis) commands `createValkeyIdempotencyStore` uses; an
 * `iovalkey` or `ioredis` client provides them, so this package does not
 * depend on a driver.
 */
export interface IIdempotencyValkey {
  /** `SET key value PXAT at NX`: `OK` when stored, `null` when the key exists. */
  set(key: string, value: string, expiry: "PXAT", at: number, condition: "NX"): Promise<"OK" | null>;
  /** `SET key value PXAT at`. */
  set(key: string, value: string, expiry: "PXAT", at: number): Promise<"OK">;
  /** `GET key`. */
  get(key: string): Promise<string | null>;
  /** `DEL key`. */
  del(key: string): Promise<number>;
}
