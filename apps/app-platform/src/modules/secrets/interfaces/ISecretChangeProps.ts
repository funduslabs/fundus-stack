import type { ISecretResource } from "./ISecretResource.ts";

/** Props of `SecretChange`. */
export interface ISecretChangeProps {
  /** The secret. */
  readonly secret: ISecretResource;
}
