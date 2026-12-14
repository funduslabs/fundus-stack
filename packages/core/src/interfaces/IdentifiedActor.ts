import type { ActorDelegate } from "./ActorDelegate.ts";

/** An actor with an id of its own: everyone but `system`. */
export interface IdentifiedActor {
  readonly type: "user" | "service_account" | "operator";
  /** The id, or the pseudonym (`psn_…`) of a pseudonymised user (ADR 0015). */
  readonly id: string;
  readonly act?: ActorDelegate | undefined;
}
