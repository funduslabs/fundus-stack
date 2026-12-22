import type { ISecretId } from "./ISecretId.ts";
import type { ISecretPermission } from "./ISecretPermission.ts";

/** Input of `readPermittedSecret`. */
export interface IReadPermittedSecretArgs extends ISecretId {
  /** The permission the caller needs on it. */
  readonly permission: ISecretPermission;
}
