import type { IActor } from "@fundusstack/platform-sdk/core";

/**
 * The event a state change emits; id, source, tenant, time and audience
 * are set by `emitEvent`.
 */
export interface IEmitEventArgs<TType extends string, TData> {
  /** Event type, `<slug>.<resource>.<event>` (§ 8.11). */
  readonly type: TType;
  /** Who caused the change. */
  readonly actor: IActor;
  /** Small payload: ids and a summary. */
  readonly data: TData;
}
