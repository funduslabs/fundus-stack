import type { IFakeStoredSecret } from "./IFakeStoredSecret.ts";

/** The secrets of the fake secret source, made by `createFakeSecretStore`. */
export interface IFakeSecretStore {
  /** The secrets by tenant id, then by full path such as `/payments/db/DB_PASSWORD`. */
  readonly secrets: ReadonlyMap<string, ReadonlyMap<string, IFakeStoredSecret>>;
  /** Sets a value at a full path; its version counts up. */
  set(tenantId: string, key: string, value: string): void;
  /** Removes the secret at a full path. */
  remove(tenantId: string, key: string): void;
}
