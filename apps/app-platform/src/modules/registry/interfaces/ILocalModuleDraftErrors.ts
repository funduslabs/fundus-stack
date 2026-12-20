/** Why the form's fields cannot be saved; a field without a problem is left out. */
export interface ILocalModuleDraftErrors {
  /** The slug is not a module slug. */
  readonly slug?: string;
  /** The address is not `localhost` or `127.0.0.1` with a port, or not only an origin. */
  readonly url?: string;
}
