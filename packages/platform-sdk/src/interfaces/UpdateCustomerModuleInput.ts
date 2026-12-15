/** Changes of a customer module; attributes left out stay as they are, the slug never changes. */
export interface UpdateCustomerModuleInput {
  /** The `etag` of the module as last read; another change in between is a `412`. */
  readonly etag: string;
  readonly name?: string;
  readonly description?: string;
  readonly url?: string;
  /** `disabled` switches the module off; `active` switches it on again. */
  readonly status?: "active" | "disabled";
}
