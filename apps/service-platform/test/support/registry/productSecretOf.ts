/**
 * The client secret of a test product, as `testProducts` configures it.
 */
export function productSecretOf(product: string): string {
  return `${product}-test-secret`;
}
