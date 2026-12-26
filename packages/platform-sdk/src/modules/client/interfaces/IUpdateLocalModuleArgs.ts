/** Changes of a local module; attributes left out stay as they are, the slug never changes. */
export interface IUpdateLocalModuleArgs {
  /** The `etag` of the module as last read; another change in between is a `412`. */
  readonly etag: string;
  /** The new URL the module is loaded from. */
  readonly url?: string;
  /** Switches the module on or off for the user. */
  readonly isEnabled?: boolean;
}
