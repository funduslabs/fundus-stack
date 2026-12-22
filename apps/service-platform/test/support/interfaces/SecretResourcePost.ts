import type { SecretStoreAccess } from "./SecretStoreAccess.ts";

/** A resource of the secret store to create. */
export interface SecretResourcePost extends SecretStoreAccess {
  /** The path of the collection. */
  readonly path: string;
  /** The resource to send. */
  readonly data: Readonly<Record<string, unknown>>;
}
