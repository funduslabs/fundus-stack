import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import { eventSource } from "../../../shared/outbox/index.ts";
import { isProductEnabled } from "../../registry/index.ts";
import type { ProductEventInput } from "../interfaces/ProductEventInput.ts";

/** Namespace of the events about enabling a product, which go to that product only. */
const PRODUCT_EVENT_PREFIX = "product.";

/** Prefix of the `source` of a product's events, `fundus-<slug>`. */
const PRODUCT_SOURCE_PREFIX = "fundus-";

/**
 * Whether a product may receive an event of a tenant, whatever its
 * subscribers filter: only while the product is enabled for the tenant. The
 * producer is the event's `source`, set by the platform (its own events, or
 * the product credential at the intake). A platform `product.*` event goes
 * only to the product it is about (`data.productId`). Events of a product
 * never go back to it, and go to others only while the producing product is
 * enabled for the tenant too.
 */
export async function productReceivesEvent(
  context: ApplicationContext,
  input: ProductEventInput,
): Promise<boolean> {
  const { event, product } = input;
  const tenantId = event.tenantId;
  if (event.source === eventSource) {
    if (event.type.startsWith(PRODUCT_EVENT_PREFIX) && productOf(event.data) !== product) return false;
  } else {
    const producer = event.source.startsWith(PRODUCT_SOURCE_PREFIX)
      ? event.source.slice(PRODUCT_SOURCE_PREFIX.length)
      : event.source;
    if (producer === product) return false;
    if (!(await isProductEnabled(context, { tenantId, product: producer }))) return false;
  }
  return isProductEnabled(context, { tenantId, product });
}

/** The product an enablement event is about (`data.productId`), if any. */
function productOf(data: unknown): unknown {
  return typeof data === "object" && data !== null
    ? (data as Record<string, unknown>)["productId"]
    : undefined;
}
