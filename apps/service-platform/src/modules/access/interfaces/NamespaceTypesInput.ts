/**
 * Resource types to check against a product's namespace.
 */
export interface NamespaceTypesInput {
  /** The product's namespace. */
  readonly namespace: string;
  /** The resource types. */
  readonly types: readonly string[];
}
