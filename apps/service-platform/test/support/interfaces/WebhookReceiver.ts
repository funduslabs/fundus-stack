import type { WebhookDelivery } from "./WebhookDelivery.ts";

/**
 * An HTTP endpoint that webhook subscriptions point to, in a container on
 * the run's network that every worker shares; each scenario posts below a
 * path of its own (`webhookReceiverPathOf`). It records every delivery and
 * answers with the status set by `respondAt` for its path or `respondWith`
 * for a prefix of it (`204` by default), or holds its answer at a path held
 * by `holdAt` until `answerHeld`. The status `0` closes the connection
 * unanswered, as an endpoint that cannot be reached. A mail a shared replica
 * posts to the shared stand-in mail service counts for the stand-in of the
 * scenario of its recipient, when that one has an answer set.
 */
export interface WebhookReceiver {
  /** Base URL on the run's network, e.g. `http://webhook-receiver.test.internal:8080`; any path below it is accepted. */
  readonly url: string;
  /** The same base URL at a name without a dot, which the platform counts as inside the installation. */
  readonly internalUrl: string;
  /** The deliveries this worker received, oldest first; a scenario reads those below its own path. */
  readonly deliveries: () => readonly WebhookDelivery[];
  /** Sets the status, and optionally headers, of later answers below a prefix, e.g. `500` to make the platform retry. */
  readonly respondWith: (
    prefix: string,
    status: number,
    headers?: Readonly<Record<string, string>>,
  ) => Promise<void>;
  /** Sets the status of later answers to one path, e.g. one subscription that keeps failing. */
  readonly respondAt: (path: string, status: number) => Promise<void>;
  /** Holds the answers to later requests to one path, e.g. to keep a delivery on its way. */
  readonly holdAt: (path: string) => Promise<void>;
  /** Answers the requests held at one path with a status and stops holding there. */
  readonly answerHeld: (path: string, status: number) => Promise<void>;
  /** Answers the held requests below a prefix and forgets its answers set (after each scenario). */
  readonly clear: (prefix: string) => Promise<void>;
  /** Stops reading the receiver's deliveries. */
  readonly stop: () => Promise<void>;
}
