/**
 * The signing secret of a test product's webhook subscriber, as
 * `testProducts` configures it: `whsec_` and the base64 of 32 bytes
 * derived from the slug. Test data only.
 */
export function productWebhookSecretOf(product: string): string {
  return `whsec_${Buffer.alloc(32, product).toString("base64")}`;
}
