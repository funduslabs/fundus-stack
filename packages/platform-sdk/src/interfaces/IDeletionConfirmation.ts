import type { IDeletionEventType } from "./IDeletionEventType.ts";

/** A deletion the platform waits for, or got, the caller's confirmation of (`deletion-confirmations`). */
export interface IDeletionConfirmation {
  /** The id of the confirmation, the one given to `get`. */
  readonly id: string;
  /** Slug of the service. */
  readonly service: string;
  /** The event the deletion follows. */
  readonly eventType: IDeletionEventType;
  /** When the service confirmed; `null` while the platform waits. */
  readonly confirmedAt: string | null;
}
