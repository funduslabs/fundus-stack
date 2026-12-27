/**
 * A request of one tenant for a resource of another, as the two-tenant
 * steps record it.
 */
export interface IIsolationProbe {
  /** The operation the request addressed. */
  readonly operationId: string;
  /** How the service kept the resource out: `404`, or an empty collection. */
  readonly outcome: "not_found" | "empty";
}
