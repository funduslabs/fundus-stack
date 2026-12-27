/** Changes of a customer module; attributes left out stay as they are, the slug never changes. */
export interface IUpdateCustomerModuleArgs {
  /** The `etag` of the module as last read; another change in between is a `412`. */
  readonly etag: string;
  /** The new display name of the module. */
  readonly name?: string;
  /** The new description of the module. */
  readonly description?: string;
  /** The new URL the module is loaded from. */
  readonly url?: string;
  /** `disabled` switches the module off; `active` switches it on again. */
  readonly status?: "active" | "disabled";
}
