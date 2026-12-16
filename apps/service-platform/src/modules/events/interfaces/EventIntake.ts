import type { ReceivedEvent } from "./ReceivedEvent.ts";

/**
 * Outcome of accepting a delivered event: new, a retry of the same
 * event, or another event under an `Idempotency-Key` already used.
 */
export type EventIntake =
  | { readonly kind: "accepted"; readonly event: ReceivedEvent }
  | { readonly kind: "repeated"; readonly event: ReceivedEvent }
  | { readonly kind: "conflict" };
