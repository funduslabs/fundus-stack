import type { WebhookDelivery } from "./WebhookDelivery.ts";

/**
 * An HTTP endpoint that webhook subscriptions point to. It records every
 * delivery and answers with the status set by `respondAt` for its path or
 * `respondWith` (`204` by default).
 */
export interface WebhookReceiver {
  /** Base URL, e.g. `http://127.0.0.1:41235`; any path below it is accepted. */
  readonly url: string;
  /** The deliveries received since the last `clear`, oldest first. */
  readonly deliveries: () => readonly WebhookDelivery[];
  /** Sets the status of later answers, e.g. `500` to make the platform retry. */
  readonly respondWith: (status: number) => void;
  /** Sets the status of later answers to one path, e.g. one subscription that keeps failing. */
  readonly respondAt: (path: string, status: number) => void;
  /** Forgets the deliveries and answers `204` again (before each scenario). */
  readonly clear: () => void;
  /** Stops the server. */
  readonly stop: () => Promise<void>;
}
