/** Who sends a request, as its log entries name them: the claims of its JWT (policy § 10.5 (3)). */
export interface ILogCaller {
  /** The principal. */
  readonly sub: string;
  /** Absent for an operator. */
  readonly tenantId?: string | undefined;
  /** Who acts for the principal (RFC 8693). */
  readonly act?: { readonly sub: string } | undefined;
}
