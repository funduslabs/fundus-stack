import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import { platformSlug, serviceOfEventType } from "../../../shared/outbox/index.ts";
import { isProductEnabled } from "../../registry/index.ts";
import type { ProductEventInput } from "../interfaces/ProductEventInput.ts";

/** Start of the types of the events about enabling a product, which go to that product only. */
const PRODUCT_EVENT_PREFIX = "platform.product.";

/** The event that tells a product it was disabled for a tenant; it goes to that product only. */
const PRODUCT_DISABLED_EVENT_TYPE = "platform.product.disabled";

/**
 * The platform event that every installed product receives whether or not it
 * is enabled for the tenant: a disabled product keeps its data, so it must
 * still hear that a user was deleted (`Data lifecycle`).
 */
const USER_DELETED_EVENT_TYPE = "platform.user.deleted";

/**
 * Whether a product may receive an event of a tenant, whatever its
 * subscribers filter: only while the product is enabled for the tenant, with
 * one exception. `platform.user.deleted` goes to every installed
 * product also while it is not enabled, because the product still holds the
 * user's data. The producer is the slug the event's type starts with, which
 * the intake checks against the product credential, so a product cannot
 * claim the exception. A `platform.product.*` event goes only to the product
 * it is about (`data.productId`), `platform.product.disabled` also though the
 * product is not enabled any more. Events of a product never go back to it,
 * and go to others only while the producing product is enabled for the
 * tenant too.
 */
export async function productReceivesEvent(
  context: ApplicationContext,
  input: ProductEventInput,
): Promise<boolean> {
  const { event, product } = input;
  const tenantId = event.tenantId;
  const producer = serviceOfEventType(event.type);
  if (producer === platformSlug) {
    if (event.type === USER_DELETED_EVENT_TYPE) return true;
    if (event.type.startsWith(PRODUCT_EVENT_PREFIX) && productOf(event.data) !== product) return false;
    // The product that was just disabled is told so, though it is not enabled any more.
    if (event.type === PRODUCT_DISABLED_EVENT_TYPE) return true;
  } else {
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
