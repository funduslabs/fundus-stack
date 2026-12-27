import type { IActor } from "@fundusstack/platform-sdk/core";

/**
 * The event a state change emits; tenant, id and time are set by
 * `emitEvent`.
 */
export interface IEmitEventArgs<TType extends `platform.${string}`, TData> {
  /** Event type, `platform.<resource>.<event>` (e.g. `platform.user.deactivated`); listed in `x-fundus-events` of the operation. */
  readonly type: TType;
  /** Who caused the change. */
  readonly actor: IActor;
  /** Small payload: ids and a summary. */
  readonly data: TData;
}
