import type { SecretStoreAccess } from "./SecretStoreAccess.ts";

/** A folder to create. */
export interface SecretFolderFixture extends SecretStoreAccess {
  /** The full path, whose missing folders are created too. */
  readonly path: string;
}
