import type { ISecretPlace } from "./ISecretPlace.ts";

/** Input of `sealValue`. */
export interface ISealValueArgs {
  /** The row the value will be stored in. */
  readonly place: ISecretPlace;
  /** The value. */
  readonly plaintext: string;
}
