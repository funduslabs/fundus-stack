/** The result of `Pseudonymizer.forget`. */
export interface Erasure {
  /** Whether a mapping row was deleted; `false` when the subject had none or was erased before. */
  readonly deleted: boolean;
}
