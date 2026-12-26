/** Changes of a customer service; attributes left out stay as they are, the slug never changes. */
export interface IUpdateCustomerServiceArgs {
  /** The `etag` of the service as last read; another change in between is a `412`. */
  readonly etag: string;
  /** The new display name of the service. */
  readonly name?: string;
  /** The new base URL the gateway sends requests to. */
  readonly url?: string;
  /** The new certificate authority that signs the service's certificates. */
  readonly certificateAuthority?: string;
  /** The service account that delivers the events of the service from now on; `null` for none. */
  readonly serviceAccountId?: string | null;
  /** `disabled` stops the gateway from reaching the service; `active` allows it again. */
  readonly status?: "active" | "disabled";
}
