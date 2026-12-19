/**
 * Resource types to check against the namespaces of the caller.
 */
export interface IAssertOwnNamespaceArgs {
  /** The namespaces the caller may write. */
  readonly namespaces: readonly string[];
  /** The resource types. */
  readonly types: readonly string[];
}
