/** Input of `heldRightsOf`. */
export interface IHeldRightsOfArgs {
  /** The SpiceDB definition. */
  readonly type: "secrets/folder" | "secrets/secret";
  /** The id of the folder or secret. */
  readonly id: string;
}
