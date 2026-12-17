/** Changes of a customer service; attributes left out stay as they are, the slug never changes. */
export interface UpdateCustomerServiceInput {
  /** The `etag` of the service as last read; another change in between is a `412`. */
  readonly etag: string;
  readonly name?: string;
  readonly url?: string;
  readonly certificateAuthority?: string;
  /** The service account that delivers the events of the service from now on; `null` for none. */
  readonly serviceAccountId?: string | null;
  /** `disabled` stops the gateway from reaching the service; `active` allows it again. */
  readonly status?: "active" | "disabled";
}
