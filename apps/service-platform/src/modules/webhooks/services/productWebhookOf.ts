import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import type { ProductDelivery } from "../interfaces/ProductDelivery.ts";
import type { ProductWebhook } from "../interfaces/ProductWebhook.ts";

/**
 * The configured subscriber a delivery to a product goes to (product and
 * URL), or `undefined` when the configuration no longer lists it.
 */
export function productWebhookOf(
  context: ApplicationContext,
  delivery: ProductDelivery,
): ProductWebhook | undefined {
  return context.config.products
    .find((product) => product.slug === delivery.product)
    ?.webhooks.find((webhook) => webhook.url === delivery.url);
}
