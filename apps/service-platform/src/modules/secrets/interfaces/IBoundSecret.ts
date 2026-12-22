import type { ISecretSource } from "./ISecretSource.ts";
import type { IStoredValue } from "./IStoredValue.ts";

/** A secret bound to the calling service, and where its value is. */
export interface IBoundSecret {
  /** The binding. */
  readonly bindingId: string;
  /** The name under which the manifest of the service declares it; empty for a binding by reference. */
  readonly declaredName: string;
  /** The folder it is in, or the one its source backs. */
  readonly folderId: string;
  /** The path in the store it is at. */
  readonly path: string;
  /** Its name. */
  readonly name: string;
  /** The stored value; `null` for a secret of a source. */
  readonly stored: IStoredValue | null;
  /** The source; `null` for a secret of the internal store. */
  readonly source: ISecretSource | null;
  /** The path in the source its folder stands for. */
  readonly sourcePath: string | null;
  /** Its path below the folder the source backs. */
  readonly entryPath: string | null;
}
