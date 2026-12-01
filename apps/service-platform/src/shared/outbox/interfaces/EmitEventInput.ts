import type { Actor } from "@fundusstack/core";

/**
 * The event a state change emits; tenant, source, id and time are set by
 * `emitEvent`.
 */
export interface EmitEventInput<TType extends string, TData> {
  /** Event type, `<snake_resource>.<past_tense>` (e.g. `user.deactivated`); listed in `x-fundus-events` of the operation. */
  readonly type: TType;
  /** Who caused the change. */
  readonly actor: Actor;
  /** Small payload: ids and a summary. */
  readonly data: TData;
}
