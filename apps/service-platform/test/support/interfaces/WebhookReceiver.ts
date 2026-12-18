import type { WebhookDelivery } from "./WebhookDelivery.ts";

/**
 * An HTTP endpoint that webhook subscriptions point to, in a container on
 * the run's network. It records every delivery and answers with the status
 * set by `respondAt` for its path or `respondWith` (`204` by default), or
 * holds its answer at a path held by `holdAt` until `answerHeld`.
 */
export interface WebhookReceiver {
  /** Base URL on the run's network, e.g. `http://webhook-receiver.test.internal:8080`; any path below it is accepted. */
  readonly url: string;
  /** The deliveries received since the last `clear`, oldest first. */
  readonly deliveries: () => readonly WebhookDelivery[];
  /** Sets the status of later answers, e.g. `500` to make the platform retry. */
  readonly respondWith: (status: number) => Promise<void>;
  /** Sets the status of later answers to one path, e.g. one subscription that keeps failing. */
  readonly respondAt: (path: string, status: number) => Promise<void>;
  /** Holds the answers to later requests to one path, e.g. to keep a delivery on its way. */
  readonly holdAt: (path: string) => Promise<void>;
  /** Answers the requests held at one path with a status and stops holding there. */
  readonly answerHeld: (path: string, status: number) => Promise<void>;
  /** Answers held requests, forgets the deliveries and answers `204` again (before each scenario). */
  readonly clear: () => Promise<void>;
  /** Stops the server. */
  readonly stop: () => Promise<void>;
}
