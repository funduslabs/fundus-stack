import type { IDecision } from "./IDecision.ts";

/** An event in the audit log of the example console. */
export interface IAuditEvent {
  /** ID of the event. */
  readonly id: string;
  /** Time of the event. */
  readonly time: string;
  /** Type of the event, such as `tool_call.allowed`. */
  readonly type: string;
  /** Name of the member or agent that caused the event. */
  readonly actor: string;
  /** Whether a member or an agent caused the event. */
  readonly actorKind: "user" | "agent";
  /** The resource the event concerns. */
  readonly resource: string;
  /** The outcome of the event. */
  readonly decision: IDecision;
}
