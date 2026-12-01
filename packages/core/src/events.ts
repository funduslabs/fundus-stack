import { createId } from "./id.ts";

/** Who caused something to happen. */
export interface Actor {
  type: "user" | "service" | "service_account" | "product" | "operator" | "system";
  id: string;
  displayName?: string;
  /**
   * `true`: the person in this actor is a pseudonym (`psn_…`), not a user id
   * (ADR 0013). Such an actor has no `displayName`.
   */
  pseudonymous?: boolean;
}

/**
 * The envelope every Fundus product uses to emit domain events. A shared
 * envelope is what lets products integrate deeply: e.g. the audit trail can
 * record events from any other product without knowing it in advance.
 *
 * Loosely follows CloudEvents (id, source, type, time).
 */
export interface FundusEvent<TType extends string = string, TData = unknown> {
  id: string;
  /** Dotted, past-tense name, e.g. `access_review.completed`. */
  type: TType;
  /** Product that emitted the event, e.g. `fundus-audit`. */
  source: string;
  tenantId: string;
  actor: Actor;
  occurredAt: string;
  data: TData;
  /** Who should see the event in realtime; absent: nobody. */
  audience?: readonly EventAudience[];
}

/** One entry of `FundusEvent.audience`: a user, a team, the whole tenant, or whoever has a permission on a resource. */
export type EventAudience =
  | { kind: "user"; id: string }
  | { kind: "team"; id: string }
  | { kind: "tenant" }
  | { kind: "permission"; resource: string; permission: string };

export interface CreateEventInput<TType extends string, TData> {
  type: TType;
  source: string;
  tenantId: string;
  actor: Actor;
  data: TData;
  occurredAt?: Date;
}

export function createEvent<TType extends string, TData>(
  input: CreateEventInput<TType, TData>,
): FundusEvent<TType, TData> {
  return {
    id: createId("evt"),
    type: input.type,
    source: input.source,
    tenantId: input.tenantId,
    actor: input.actor,
    occurredAt: (input.occurredAt ?? new Date()).toISOString(),
    data: input.data,
  };
}
