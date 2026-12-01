import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import { eventSource } from "../../../shared/outbox/index.ts";
import { hasLicensedAccess, keepsLicensedData } from "../../registry/index.ts";
import type { ProductEventInput } from "../interfaces/ProductEventInput.ts";

/** Namespace of the license events, which go to the license's own product only. */
const LICENSE_EVENT_PREFIX = "license.";

/** Prefix of the `source` of a product's events, `fundus-<slug>`. */
const PRODUCT_SOURCE_PREFIX = "fundus-";

/**
 * Whether a product may receive an event of a tenant, whatever its
 * subscribers filter. The producer is the event's `source`, set by the
 * platform (its own events, or the product credential at the intake). A
 * platform `license.*` event goes only to the product of that license
 * (`data.productId`). Any other event goes to a product only when the
 * tenant held its license and the product may still keep the tenant's
 * data when the event occurred (`keepsLicensedData`). Events of a product
 * never go back to it, and go to others only while the tenant has access
 * to the producing product.
 */
export async function productReceivesEvent(
  context: ApplicationContext,
  input: ProductEventInput,
): Promise<boolean> {
  const { event, product } = input;
  const tenantId = event.tenantId;
  if (event.source === eventSource) {
    if (event.type.startsWith(LICENSE_EVENT_PREFIX)) return licensedProductOf(event.data) === product;
  } else {
    const producer = event.source.startsWith(PRODUCT_SOURCE_PREFIX)
      ? event.source.slice(PRODUCT_SOURCE_PREFIX.length)
      : event.source;
    if (producer === product) return false;
    if (!(await hasLicensedAccess(context, { tenantId, product: producer }))) return false;
  }
  return keepsLicensedData(context, { tenantId, product, at: new Date(event.occurredAt) });
}

/** The product a license event is about (`data.productId`), if any. */
function licensedProductOf(data: unknown): unknown {
  return typeof data === "object" && data !== null
    ? (data as Record<string, unknown>)["productId"]
    : undefined;
}
