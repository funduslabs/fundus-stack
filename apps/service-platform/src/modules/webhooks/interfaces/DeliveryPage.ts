import type { IJsonApiResource, IListPage } from "@fundusstack/server";
import type { WebhookDelivery } from "./WebhookDelivery.ts";

/**
 * A page of deliveries and the resources `include` asked for.
 */
export interface DeliveryPage {
  /** The page. */
  readonly page: IListPage<WebhookDelivery>;
  /** The included subscriptions. */
  readonly included: readonly IJsonApiResource[];
}
