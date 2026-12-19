/** A local module to enter. */
export interface ICreateLocalModuleArgs {
  /** The slug of the module it replaces, or of a new module; unique for the user, never changes. */
  readonly slug: string;
  /** Origin of the module: `http` or `https`, the host `localhost` or `127.0.0.1` and a port, no path. */
  readonly url: string;
  /** `true` by default. */
  readonly isEnabled?: boolean;
}
