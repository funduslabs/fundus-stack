import type { IReceivedEvent } from "./IReceivedEvent.ts";

/**
 * Outcome of accepting a delivered event: new, a retry of the same
 * event, or another event under an `Idempotency-Key` already used.
 */
export type IEventIntake =
  | { readonly kind: "accepted"; readonly event: IReceivedEvent }
  | { readonly kind: "repeated"; readonly event: IReceivedEvent }
  | { readonly kind: "conflict" };
