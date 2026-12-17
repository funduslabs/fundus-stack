import type { ProductRequest } from "../../stubs/interfaces/ProductRequest.ts";
import type { PlatformWorld } from "../interfaces/PlatformWorld.ts";
import type { SubscriberDeliveryQuery } from "../interfaces/SubscriberDeliveryQuery.ts";
import { operatorPartition } from "../operatorPartition.ts";
import { internalSubscriberPathOf } from "./internalSubscriberPathOf.ts";

/**
 * The deliveries of an event type the stub product got at an internal
 * subscriber's endpoint for the scenario's tenants and the operators (or the
 * given tenants), oldest first. Deliveries of other scenarios' tenants are
 * ignored; those of the operators are shared by every scenario, so a step
 * tells them apart by a value.
 */
export function subscriberDeliveriesOf(
  world: PlatformWorld,
  query: SubscriberDeliveryQuery,
): ProductRequest[] {
  const path = internalSubscriberPathOf(query.subscriber);
  const tenantIds = new Set(
    query.tenantIds ?? [...[...world.tenants.values()].map((tenant) => tenant.id), operatorPartition],
  );
  return world.environment.stubProduct.requests().filter((request) => {
    if (request.method !== "POST" || request.path !== path) return false;
    const event = JSON.parse(request.body) as { readonly type?: unknown; readonly tenantId?: unknown };
    return event.type === query.eventType && tenantIds.has(String(event.tenantId));
  });
}
