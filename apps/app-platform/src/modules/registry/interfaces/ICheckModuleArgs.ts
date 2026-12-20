/** A switched-off customer module whose checks run before it is switched on. */
export interface ICheckModuleArgs {
  /** The id of the module. */
  readonly id: string;
  /** Its registered slug. */
  readonly slug: string;
  /** Its registered name. */
  readonly name: string;
  /** The `etag` it was read or saved with, for switching it on. */
  readonly etag: string;
}
