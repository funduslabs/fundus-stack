/**
 * The path of a test product's webhook subscriber on the stub product, as
 * `testProducts` configures it.
 */
export function productWebhookPathOf(product: string): string {
  return `/${product}/platform-events`;
}
