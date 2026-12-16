import type { DeletionEventType } from "./DeletionEventType.ts";

/** A deletion the platform waits for, or got, the caller's confirmation of (`deletion-confirmations`). */
export interface DeletionConfirmation {
  readonly id: string;
  /** Slug of the service. */
  readonly service: string;
  /** The event the deletion follows. */
  readonly eventType: DeletionEventType;
  /** When the service confirmed; `null` while the platform waits. */
  readonly confirmedAt: string | null;
}
