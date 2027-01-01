/** Definitions of the base schema without a relation `tenant`: their objects belong to no tenant. */
export const SHARED_DEFINITIONS: readonly string[] = [
  "tenant",
  "product",
  "product_namespace",
  "operator",
  "installation",
] as const;
