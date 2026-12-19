import type { IExchangeWorld } from "./IExchangeWorld.ts";
import type { IContractSteps } from "./IContractSteps.ts";

/**
 * One Standard Webhooks delivery a contract step posts to the service.
 */
export interface IPostWebhookDeliveryArgs {
  /** The scenario's world. */
  readonly world: IExchangeWorld;
  /** The options of the contract steps. */
  readonly options: IContractSteps;
  /** `webhook-id`; the event's id. */
  readonly id: string;
  /** The body, as signed. */
  readonly body: string;
  /** `webhook-timestamp`, seconds since the epoch; now by default, ten minutes ago for `stale`. */
  readonly timestamp?: number;
  /** How the delivery is signed: right, with another secret, too long ago, or not at all. */
  readonly signature: "valid" | "other_secret" | "stale" | "none";
}
