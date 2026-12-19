/**
 * Input of `findTenantByHost`.
 */
export interface IFindTenantByHostArgs {
  /** The address of the request: the `Host` header, `host` or `host:port`, in lower case. */
  readonly host: string;
}
