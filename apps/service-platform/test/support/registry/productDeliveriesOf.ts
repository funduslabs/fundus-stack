import type { ProductRequest } from "../../stubs/interfaces/ProductRequest.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import type { ProductDeliveryQuery } from "../interfaces/ProductDeliveryQuery.ts";
import { productWebhookPathOf } from "./productWebhookPathOf.ts";

/**
 * The deliveries of an event type the stub product got at a product's
 * webhook subscriber for the scenario's tenants (or the given ones),
 * oldest first. Deliveries of other scenarios' tenants are ignored.
 */
export function productDeliveriesOf(world: PlatformWorld, query: ProductDeliveryQuery): ProductRequest[] {
  const path = productWebhookPathOf(query.product);
  const tenantIds = new Set(query.tenantIds ?? [...world.tenants.values()].map((tenant) => tenant.id));
  return world.environment.stubProduct.requests().filter((request) => {
    if (request.method !== "POST" || request.path !== path) return false;
    const event = JSON.parse(request.body) as { readonly type?: unknown; readonly tenantId?: unknown };
    return event.type === query.eventType && tenantIds.has(String(event.tenantId));
  });
}
