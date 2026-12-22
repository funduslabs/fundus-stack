import type { ISecretBindingId } from "./ISecretBindingId.ts";

/** Input of `readPermittedBinding`. */
export interface IReadPermittedBindingArgs extends ISecretBindingId {
  /** The permission of `secrets/binding` the caller needs. */
  readonly permission: "view" | "manage";
}
