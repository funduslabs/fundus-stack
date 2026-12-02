import type { Actor } from "@funduslabs/core";

/**
 * The event a state change emits; id, source, tenant, time and audience
 * are set by `emitEvent`.
 */
export interface EmitEventInput<TType extends string, TData> {
  /** Event type, `<event_prefix>.<snake_resource>_<past_tense>` (ADR G-0014). */
  readonly type: TType;
  /** Who caused the change. */
  readonly actor: Actor;
  /** Small payload: ids and a summary. */
  readonly data: TData;
}
