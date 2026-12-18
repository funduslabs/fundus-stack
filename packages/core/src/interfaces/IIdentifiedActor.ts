import type { IActorDelegate } from "./IActorDelegate.ts";

/** An actor with an id of its own: everyone but `system`. */
export interface IIdentifiedActor {
  readonly type: "user" | "service_account" | "operator";
  /** The id, or the pseudonym (`psn_…`) of a pseudonymised user (ADR 0015). */
  readonly id: string;
  readonly act?: IActorDelegate | undefined;
}
