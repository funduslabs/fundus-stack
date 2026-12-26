/**
 * Input of `assertOwnNamespace`.
 */
export interface ICheckOwnNamespaceArgs {
  /** The product's namespace. */
  readonly namespace: string;
  /** Resource types to check. */
  readonly types: readonly string[];
}
