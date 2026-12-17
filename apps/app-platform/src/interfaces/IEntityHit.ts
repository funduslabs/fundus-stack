/** An object a search found: what the command menu shows and where it opens. */
export interface IEntityHit {
  /** The id of the object. */
  readonly id: string;
  /** Its name. */
  readonly label: string;
  /** A further fact, e.g. the e-mail address of a user. */
  readonly description?: string;
  /** The page that opens it. */
  readonly path: string;
  /** Search parameters of `path`, e.g. `{ search: "Claude" }`. */
  readonly search?: Readonly<Record<string, string>>;
}
