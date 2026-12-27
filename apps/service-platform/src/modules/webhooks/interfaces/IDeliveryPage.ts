import type { IJsonApiResource, IListPage } from "@fundusstack/server-sdk/http";
import type { IWebhookDelivery } from "./IWebhookDelivery.ts";

/**
 * A page of deliveries and the resources `include` asked for.
 */
export interface IDeliveryPage {
  /** The page. */
  readonly page: IListPage<IWebhookDelivery>;
  /** The included subscriptions. */
  readonly included: readonly IJsonApiResource[];
}
