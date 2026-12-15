import type { IEventDirection } from "./IEventDirection.ts";
import type { IType } from "./IType.ts";

/** A browser event, as `defineEvent` takes and returns it. */
export interface IEvent<TPayload = unknown> {
  /** Starts with the slug of the owner, `platform` for the host: `handoff.opened`. */
  readonly id: string;
  /** `emitted`: only the owner publishes it; `accepted`: everyone does. */
  readonly direction: IEventDirection;
  /** What the event means. */
  readonly description: string;
  /** Type of the payload, `type<{ handoffId: string }>()`. */
  readonly payload: IType<TPayload>;
}
