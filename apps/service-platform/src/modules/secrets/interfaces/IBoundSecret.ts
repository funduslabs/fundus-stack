import type { IEncryptedValue } from "./IEncryptedValue.ts";

/** A secret bound to the calling service, with its stored value. */
export interface IBoundSecret extends IEncryptedValue {
  /** The binding. */
  readonly bindingId: string;
  /** The secret. */
  readonly secretId: string;
  /** The folder it is in. */
  readonly folderId: string;
  /** The path of the folder. */
  readonly folderPath: string;
  /** Its name. */
  readonly name: string;
  /** The version of the value. */
  readonly version: number;
  /** The name under which the manifest of the service declares it; empty for a binding by reference. */
  readonly declaredName: string;
}
