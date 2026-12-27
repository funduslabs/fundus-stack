import type { IEventEnvelope } from "@fundusstack/platform-sdk/core";
import type { IManifestNotification } from "@fundusstack/platform-sdk/manifest";

/**
 * An event of the outbox to create notifications for.
 */
export interface ICreateNotificationsArgs {
  /** The event. */
  readonly event: IEventEnvelope;
  /** The notification the stored manifest of a product declares for an event type; registry's `findNotificationTemplate`, passed in by the outbox consumers. */
  readonly findNotificationTemplate: (input: {
    readonly product: string;
    readonly eventType: string;
  }) => Promise<IManifestNotification | undefined>;
}
