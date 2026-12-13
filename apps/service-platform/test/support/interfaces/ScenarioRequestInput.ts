/**
 * What a `When` step sends: method and path, and optionally the tenant and
 * principal by their aliases. Headers and body come from the pending request.
 */
export interface ScenarioRequestInput {
  /** HTTP method. */
  readonly method: string;
  /** Path and query string; `{name}` is replaced by a remembered value. */
  readonly path: string;
  /** Alias of the tenant whose host receives the request; the operator address when absent. */
  readonly tenant?: string;
  /** Alias of the principal whose headers are sent; anonymous when absent. */
  readonly principal?: string;
  /** Client address to send from instead of the principal's (same cookies); for polling. */
  readonly clientAddress?: string;
}
