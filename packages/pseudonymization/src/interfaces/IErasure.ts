/** The result of `Pseudonymizer.forget`. */
export interface IErasure {
  /** Whether a mapping row was isDeleted; `false` when the subject had none or was erased before. */
  readonly isDeleted: boolean;
}
